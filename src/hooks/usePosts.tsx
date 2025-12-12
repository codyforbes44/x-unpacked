import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

type ReactionType = 'love' | 'funny' | 'insightful' | 'fire' | 'sad';

interface Profile {
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface PostWithDetails {
  id: string;
  content: string;
  image_url: string | null;
  created_at: string;
  user_id: string;
  profile: Profile | null;
  reactions: {
    reaction_type: ReactionType;
    count: number;
    user_reacted: boolean;
  }[];
  comments_count: number;
  bookmarked: boolean;
  reposted: boolean;
  reposts_count: number;
}

export const usePosts = () => {
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [pendingPosts, setPendingPosts] = useState<PostWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const showNewPosts = () => {
    setPosts((prev) => [...pendingPosts, ...prev]);
    setPendingPosts([]);
    setNewPostsCount(0);
  };

  const fetchPosts = async () => {
    try {
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      const postsWithDetails = await Promise.all(
        (postsData || []).map(async (post) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('username, display_name, avatar_url')
            .eq('user_id', post.user_id)
            .maybeSingle();

          const { data: reactionsData } = await supabase
            .from('reactions')
            .select('reaction_type, user_id')
            .eq('post_id', post.id);

          const reactionTypes: ReactionType[] = ['love', 'funny', 'insightful', 'fire', 'sad'];
          const reactions = reactionTypes.map((type) => {
            const typeReactions = reactionsData?.filter((r) => r.reaction_type === type) || [];
            return {
              reaction_type: type,
              count: typeReactions.length,
              user_reacted: user ? typeReactions.some((r) => r.user_id === user.id) : false,
            };
          });

          const { count: commentsCount } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          // Get reposts count
          const { count: repostsCount } = await supabase
            .from('reposts')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          // Check if user reposted
          let reposted = false;
          if (user) {
            const { data: repostData } = await supabase
              .from('reposts')
              .select('id')
              .eq('post_id', post.id)
              .eq('user_id', user.id)
              .maybeSingle();
            reposted = !!repostData;
          }

          let bookmarked = false;
          if (user) {
            const { data: bookmarkData } = await supabase
              .from('bookmarks')
              .select('id')
              .eq('post_id', post.id)
              .eq('user_id', user.id)
              .maybeSingle();
            bookmarked = !!bookmarkData;
          }

          return {
            id: post.id,
            content: post.content,
            image_url: post.image_url,
            created_at: post.created_at,
            user_id: post.user_id,
            profile: profileData,
            reactions,
            comments_count: commentsCount || 0,
            bookmarked,
            reposted,
            reposts_count: repostsCount || 0,
          };
        })
      );

      setPosts(postsWithDetails);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (content: string, imageUrl?: string) => {
    if (!user) {
      toast({ title: 'Please sign in to post', variant: 'destructive' });
      return false;
    }

    try {
      const { error } = await supabase.from('posts').insert({
        user_id: user.id,
        content,
        image_url: imageUrl || null,
      });

      if (error) throw error;
      toast({ title: 'Post created!' });
      await fetchPosts();
      return true;
    } catch (error: any) {
      toast({ title: 'Error creating post', description: error.message, variant: 'destructive' });
      return false;
    }
  };

  const deletePost = async (postId: string) => {
    if (!user) {
      toast({ title: 'Please sign in', variant: 'destructive' });
      return false;
    }

    try {
      const { error } = await supabase.from('posts').delete().eq('id', postId).eq('user_id', user.id);

      if (error) throw error;
      toast({ title: 'Post deleted' });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      return true;
    } catch (error: any) {
      toast({ title: 'Error deleting post', description: error.message, variant: 'destructive' });
      return false;
    }
  };

  const toggleReaction = async (postId: string, reactionType: ReactionType) => {
    if (!user) {
      toast({ title: 'Please sign in to react', variant: 'destructive' });
      return;
    }

    const post = posts.find((p) => p.id === postId);
    const reaction = post?.reactions.find((r) => r.reaction_type === reactionType);

    try {
      if (reaction?.user_reacted) {
        await supabase
          .from('reactions')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id)
          .eq('reaction_type', reactionType);
      } else {
        await supabase.from('reactions').insert({
          post_id: postId,
          user_id: user.id,
          reaction_type: reactionType,
        });
      }

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          return {
            ...p,
            reactions: p.reactions.map((r) => {
              if (r.reaction_type !== reactionType) return r;
              return {
                ...r,
                count: r.user_reacted ? r.count - 1 : r.count + 1,
                user_reacted: !r.user_reacted,
              };
            }),
          };
        })
      );
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const toggleBookmark = async (postId: string) => {
    if (!user) {
      toast({ title: 'Please sign in to bookmark', variant: 'destructive' });
      return;
    }

    const post = posts.find((p) => p.id === postId);

    try {
      if (post?.bookmarked) {
        await supabase.from('bookmarks').delete().eq('post_id', postId).eq('user_id', user.id);
      } else {
        await supabase.from('bookmarks').insert({ post_id: postId, user_id: user.id });
      }

      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p))
      );
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const toggleRepost = async (postId: string) => {
    if (!user) {
      toast({ title: 'Please sign in to repost', variant: 'destructive' });
      return false;
    }

    const post = posts.find((p) => p.id === postId);

    try {
      if (post?.reposted) {
        await supabase.from('reposts').delete().eq('post_id', postId).eq('user_id', user.id);
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, reposted: false, reposts_count: p.reposts_count - 1 } : p
          )
        );
        toast({ title: 'Repost removed' });
      } else {
        await supabase.from('reposts').insert({ post_id: postId, user_id: user.id });
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, reposted: true, reposts_count: p.reposts_count + 1 } : p
          )
        );
        toast({ title: 'Reposted!' });
      }
      return true;
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return false;
    }
  };

  const fetchSinglePost = async (postId: string): Promise<PostWithDetails | null> => {
    try {
      const { data: post } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single();

      if (!post) return null;

      const { data: profileData } = await supabase
        .from('profiles')
        .select('username, display_name, avatar_url')
        .eq('user_id', post.user_id)
        .maybeSingle();

      const { data: reactionsData } = await supabase
        .from('reactions')
        .select('reaction_type, user_id')
        .eq('post_id', post.id);

      const reactionTypes: ReactionType[] = ['love', 'funny', 'insightful', 'fire', 'sad'];
      const reactions = reactionTypes.map((type) => {
        const typeReactions = reactionsData?.filter((r) => r.reaction_type === type) || [];
        return {
          reaction_type: type,
          count: typeReactions.length,
          user_reacted: user ? typeReactions.some((r) => r.user_id === user.id) : false,
        };
      });

      const { count: commentsCount } = await supabase
        .from('comments')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', post.id);

      const { count: repostsCount } = await supabase
        .from('reposts')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', post.id);

      let reposted = false;
      let bookmarked = false;
      if (user) {
        const { data: repostData } = await supabase
          .from('reposts')
          .select('id')
          .eq('post_id', post.id)
          .eq('user_id', user.id)
          .maybeSingle();
        reposted = !!repostData;

        const { data: bookmarkData } = await supabase
          .from('bookmarks')
          .select('id')
          .eq('post_id', post.id)
          .eq('user_id', user.id)
          .maybeSingle();
        bookmarked = !!bookmarkData;
      }

      return {
        id: post.id,
        content: post.content,
        image_url: post.image_url,
        created_at: post.created_at,
        user_id: post.user_id,
        profile: profileData,
        reactions,
        comments_count: commentsCount || 0,
        bookmarked,
        reposted,
        reposts_count: repostsCount || 0,
      };
    } catch (error) {
      console.error('Error fetching single post:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchPosts();

    const channel = supabase
      .channel('posts-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        async (payload) => {
          console.log('New post received:', payload);
          const newPostData = payload.new as { user_id?: string };
          // If it's the current user's post, add directly; otherwise queue it
          if (user && newPostData.user_id === user.id) {
            const newPost = await fetchSinglePost(payload.new.id);
            if (newPost) {
              setPosts((prev) => [newPost, ...prev]);
            }
          } else {
            const newPost = await fetchSinglePost(payload.new.id);
            if (newPost) {
              setPendingPosts((prev) => [newPost, ...prev]);
              setNewPostsCount((prev) => prev + 1);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'posts' },
        (payload) => {
          console.log('Post deleted:', payload);
          setPosts((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'posts' },
        async (payload) => {
          console.log('Post updated:', payload);
          const updatedPost = await fetchSinglePost(payload.new.id);
          if (updatedPost) {
            setPosts((prev) =>
              prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reactions' },
        async (payload) => {
          const newData = payload.new as { post_id?: string } | null;
          const oldData = payload.old as { post_id?: string } | null;
          const postId = newData?.post_id || oldData?.post_id;
          if (postId) {
            const updatedPost = await fetchSinglePost(postId);
            if (updatedPost) {
              setPosts((prev) =>
                prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
              );
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'comments' },
        async (payload) => {
          const newData = payload.new as { post_id?: string } | null;
          const oldData = payload.old as { post_id?: string } | null;
          const postId = newData?.post_id || oldData?.post_id;
          if (postId) {
            const updatedPost = await fetchSinglePost(postId);
            if (updatedPost) {
              setPosts((prev) =>
                prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
              );
            }
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    posts,
    loading,
    newPostsCount,
    showNewPosts,
    createPost,
    deletePost,
    toggleReaction,
    toggleBookmark,
    toggleRepost,
    refetch: fetchPosts,
  };
};
