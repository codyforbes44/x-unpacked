import { useState, useEffect, useCallback, useRef } from 'react';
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

// Batch fetch profiles for multiple user IDs
const batchFetchProfiles = async (userIds: string[]): Promise<Map<string, Profile>> => {
  const uniqueIds = [...new Set(userIds)];
  const profilesMap = new Map<string, Profile>();
  
  if (uniqueIds.length === 0) return profilesMap;

  const { data } = await supabase
    .from('profiles')
    .select('user_id, username, display_name, avatar_url')
    .in('user_id', uniqueIds);

  (data || []).forEach((p) => {
    profilesMap.set(p.user_id, {
      username: p.username,
      display_name: p.display_name,
      avatar_url: p.avatar_url,
    });
  });

  return profilesMap;
};

export const usePosts = () => {
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [pendingPosts, setPendingPosts] = useState<PostWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showNewPosts = () => {
    setPosts((prev) => [...pendingPosts, ...prev]);
    setPendingPosts([]);
    setNewPostsCount(0);
  };

  const fetchPosts = useCallback(async () => {
    try {
      // Fetch all posts
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;
      if (!postsData || postsData.length === 0) {
        setPosts([]);
        return;
      }

      const postIds = postsData.map(p => p.id);
      const userIds = postsData.map(p => p.user_id);

      // Batch fetch all related data in parallel
      const [
        profilesMap,
        reactionsData,
        commentsData,
        repostsData,
        bookmarksData,
        userRepostsData
      ] = await Promise.all([
        batchFetchProfiles(userIds),
        supabase.from('reactions').select('post_id, reaction_type, user_id').in('post_id', postIds),
        supabase.from('comments').select('post_id').in('post_id', postIds),
        supabase.from('reposts').select('post_id').in('post_id', postIds),
        user 
          ? supabase.from('bookmarks').select('post_id').eq('user_id', user.id).in('post_id', postIds)
          : Promise.resolve({ data: [] }),
        user
          ? supabase.from('reposts').select('post_id').eq('user_id', user.id).in('post_id', postIds)
          : Promise.resolve({ data: [] })
      ]);

      // Build lookup maps
      const reactionsMap = new Map<string, { reaction_type: ReactionType; user_id: string }[]>();
      (reactionsData.data || []).forEach((r) => {
        const existing = reactionsMap.get(r.post_id) || [];
        existing.push({ reaction_type: r.reaction_type as ReactionType, user_id: r.user_id });
        reactionsMap.set(r.post_id, existing);
      });

      const commentsCountMap = new Map<string, number>();
      (commentsData.data || []).forEach((c) => {
        commentsCountMap.set(c.post_id, (commentsCountMap.get(c.post_id) || 0) + 1);
      });

      const repostsCountMap = new Map<string, number>();
      (repostsData.data || []).forEach((r) => {
        repostsCountMap.set(r.post_id, (repostsCountMap.get(r.post_id) || 0) + 1);
      });

      const bookmarksSet = new Set((bookmarksData.data || []).map(b => b.post_id));
      const userRepostsSet = new Set((userRepostsData.data || []).map(r => r.post_id));

      const reactionTypes: ReactionType[] = ['love', 'funny', 'insightful', 'fire', 'sad'];

      const postsWithDetails: PostWithDetails[] = postsData.map((post) => {
        const postReactions = reactionsMap.get(post.id) || [];
        const reactions = reactionTypes.map((type) => {
          const typeReactions = postReactions.filter((r) => r.reaction_type === type);
          return {
            reaction_type: type,
            count: typeReactions.length,
            user_reacted: user ? typeReactions.some((r) => r.user_id === user.id) : false,
          };
        });

        return {
          id: post.id,
          content: post.content,
          image_url: post.image_url,
          created_at: post.created_at,
          user_id: post.user_id,
          profile: profilesMap.get(post.user_id) || null,
          reactions,
          comments_count: commentsCountMap.get(post.id) || 0,
          bookmarked: bookmarksSet.has(post.id),
          reposted: userRepostsSet.has(post.id),
          reposts_count: repostsCountMap.get(post.id) || 0,
        };
      });

      setPosts(postsWithDetails);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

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

    // Optimistic update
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
    } catch (error: any) {
      // Revert on error
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          return {
            ...p,
            reactions: p.reactions.map((r) => {
              if (r.reaction_type !== reactionType) return r;
              return {
                ...r,
                count: reaction?.user_reacted ? r.count + 1 : r.count - 1,
                user_reacted: reaction?.user_reacted ?? false,
              };
            }),
          };
        })
      );
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const toggleBookmark = async (postId: string) => {
    if (!user) {
      toast({ title: 'Please sign in to bookmark', variant: 'destructive' });
      return;
    }

    const post = posts.find((p) => p.id === postId);
    const wasBookmarked = post?.bookmarked;

    // Optimistic update
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p))
    );

    try {
      if (wasBookmarked) {
        await supabase.from('bookmarks').delete().eq('post_id', postId).eq('user_id', user.id);
      } else {
        await supabase.from('bookmarks').insert({ post_id: postId, user_id: user.id });
      }
    } catch (error: any) {
      // Revert on error
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, bookmarked: wasBookmarked ?? false } : p))
      );
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const toggleRepost = async (postId: string) => {
    if (!user) {
      toast({ title: 'Please sign in to repost', variant: 'destructive' });
      return false;
    }

    const post = posts.find((p) => p.id === postId);
    const wasReposted = post?.reposted;

    // Optimistic update
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId 
          ? { ...p, reposted: !p.reposted, reposts_count: p.reposted ? p.reposts_count - 1 : p.reposts_count + 1 } 
          : p
      )
    );

    try {
      if (wasReposted) {
        await supabase.from('reposts').delete().eq('post_id', postId).eq('user_id', user.id);
        toast({ title: 'Repost removed' });
      } else {
        await supabase.from('reposts').insert({ post_id: postId, user_id: user.id });
        toast({ title: 'Reposted!' });
      }
      return true;
    } catch (error: any) {
      // Revert on error
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId 
            ? { ...p, reposted: wasReposted ?? false, reposts_count: wasReposted ? (post?.reposts_count ?? 0) : (post?.reposts_count ?? 1) } 
            : p
        )
      );
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return false;
    }
  };

  const fetchSinglePost = useCallback(async (postId: string): Promise<PostWithDetails | null> => {
    try {
      const { data: post } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single();

      if (!post) return null;

      const [profilesMap, reactionsData, commentsCount, repostsCount] = await Promise.all([
        batchFetchProfiles([post.user_id]),
        supabase.from('reactions').select('reaction_type, user_id').eq('post_id', post.id),
        supabase.from('comments').select('*', { count: 'exact', head: true }).eq('post_id', post.id),
        supabase.from('reposts').select('*', { count: 'exact', head: true }).eq('post_id', post.id)
      ]);

      const reactionTypes: ReactionType[] = ['love', 'funny', 'insightful', 'fire', 'sad'];
      const reactions = reactionTypes.map((type) => {
        const typeReactions = (reactionsData.data || []).filter((r) => r.reaction_type === type);
        return {
          reaction_type: type,
          count: typeReactions.length,
          user_reacted: user ? typeReactions.some((r) => r.user_id === user.id) : false,
        };
      });

      let reposted = false;
      let bookmarked = false;
      if (user) {
        const [repostData, bookmarkData] = await Promise.all([
          supabase.from('reposts').select('id').eq('post_id', post.id).eq('user_id', user.id).maybeSingle(),
          supabase.from('bookmarks').select('id').eq('post_id', post.id).eq('user_id', user.id).maybeSingle()
        ]);
        reposted = !!repostData.data;
        bookmarked = !!bookmarkData.data;
      }

      return {
        id: post.id,
        content: post.content,
        image_url: post.image_url,
        created_at: post.created_at,
        user_id: post.user_id,
        profile: profilesMap.get(post.user_id) || null,
        reactions,
        comments_count: commentsCount.count || 0,
        bookmarked,
        reposted,
        reposts_count: repostsCount.count || 0,
      };
    } catch (error) {
      console.error('Error fetching single post:', error);
      return null;
    }
  }, [user]);

  // Debounced realtime update handler
  const debouncedUpdate = useCallback((callback: () => void) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(callback, 300);
  }, []);

  useEffect(() => {
    fetchPosts();

    const channel = supabase
      .channel('posts-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        async (payload) => {
          const newPostData = payload.new as { user_id?: string };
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
          setPosts((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'posts' },
        async (payload) => {
          debouncedUpdate(async () => {
            const updatedPost = await fetchSinglePost(payload.new.id);
            if (updatedPost) {
              setPosts((prev) =>
                prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
              );
            }
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'comments' },
        (payload) => {
          const newData = payload.new as { post_id?: string } | null;
          const oldData = payload.old as { post_id?: string } | null;
          const postId = newData?.post_id || oldData?.post_id;
          if (postId) {
            // Update comments count locally without refetching
            const isInsert = payload.eventType === 'INSERT';
            const isDelete = payload.eventType === 'DELETE';
            if (isInsert || isDelete) {
              setPosts((prev) =>
                prev.map((p) => {
                  if (p.id !== postId) return p;
                  return {
                    ...p,
                    comments_count: isInsert ? p.comments_count + 1 : Math.max(0, p.comments_count - 1),
                  };
                })
              );
            }
          }
        }
      )
      .subscribe();

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      supabase.removeChannel(channel);
    };
  }, [user, fetchPosts, fetchSinglePost, debouncedUpdate]);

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
