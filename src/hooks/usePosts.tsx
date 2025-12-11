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
}

export const usePosts = () => {
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchPosts = async () => {
    try {
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      const postsWithDetails = await Promise.all(
        (postsData || []).map(async (post) => {
          // Fetch profile separately
          const { data: profileData } = await supabase
            .from('profiles')
            .select('username, display_name, avatar_url')
            .eq('user_id', post.user_id)
            .maybeSingle();

          // Get reactions grouped by type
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

          // Get comments count
          const { count: commentsCount } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          // Check if bookmarked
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

  useEffect(() => {
    fetchPosts();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('posts-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        fetchPosts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reactions' }, () => {
        fetchPosts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return { posts, loading, createPost, toggleReaction, toggleBookmark, refetch: fetchPosts };
};
