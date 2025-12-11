import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface BookmarkedPost {
  id: string;
  content: string;
  image_url: string | null;
  created_at: string;
  user_id: string;
  profile: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
  reactions: Array<{
    id: string;
    user_id: string;
    reaction_type: string;
  }>;
  comments_count: number;
  bookmarked_at: string;
}

export const useBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchBookmarks = async () => {
    if (!user) {
      setBookmarks([]);
      setLoading(false);
      return;
    }

    try {
      const { data: bookmarkData, error: bookmarkError } = await supabase
        .from('bookmarks')
        .select('post_id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (bookmarkError) throw bookmarkError;

      if (!bookmarkData || bookmarkData.length === 0) {
        setBookmarks([]);
        setLoading(false);
        return;
      }

      const postIds = bookmarkData.map(b => b.post_id);
      
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select(`
          id,
          content,
          image_url,
          created_at,
          user_id,
          profiles!posts_user_id_fkey (
            username,
            display_name,
            avatar_url
          ),
          reactions (
            id,
            user_id,
            reaction_type
          )
        `)
        .in('id', postIds);

      if (postsError) throw postsError;

      // Get comments count for each post
      const { data: commentsData } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds);

      const commentsCountMap = (commentsData || []).reduce((acc, comment) => {
        acc[comment.post_id] = (acc[comment.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const bookmarksMap = bookmarkData.reduce((acc, b) => {
        acc[b.post_id] = b.created_at;
        return acc;
      }, {} as Record<string, string>);

      const enrichedBookmarks: BookmarkedPost[] = (postsData || []).map(post => ({
        id: post.id,
        content: post.content,
        image_url: post.image_url,
        created_at: post.created_at,
        user_id: post.user_id,
        profile: Array.isArray(post.profiles) ? post.profiles[0] : post.profiles,
        reactions: post.reactions || [],
        comments_count: commentsCountMap[post.id] || 0,
        bookmarked_at: bookmarksMap[post.id]
      }));

      // Sort by bookmark date
      enrichedBookmarks.sort((a, b) => 
        new Date(b.bookmarked_at).getTime() - new Date(a.bookmarked_at).getTime()
      );

      setBookmarks(enrichedBookmarks);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      toast({
        title: 'Error',
        description: 'Failed to load bookmarks',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const removeBookmark = async (postId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      if (error) throw error;

      setBookmarks(prev => prev.filter(b => b.id !== postId));
      toast({
        title: 'Removed',
        description: 'Post removed from bookmarks'
      });
    } catch (error) {
      console.error('Error removing bookmark:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove bookmark',
        variant: 'destructive'
      });
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  return { bookmarks, loading, removeBookmark, refetch: fetchBookmarks };
};
