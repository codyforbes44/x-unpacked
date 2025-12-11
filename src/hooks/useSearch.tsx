import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface SearchResult {
  posts: Array<{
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
    reactions_count: number;
    comments_count: number;
  }>;
  users: Array<{
    user_id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    bio: string | null;
  }>;
}

export const useSearch = () => {
  const [results, setResults] = useState<SearchResult>({ posts: [], users: [] });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const search = async (query: string) => {
    if (!query.trim()) {
      setResults({ posts: [], users: [] });
      return;
    }

    setLoading(true);

    try {
      // Search posts
      const { data: postsData } = await supabase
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
          )
        `)
        .ilike('content', `%${query}%`)
        .order('created_at', { ascending: false })
        .limit(20);

      // Get reactions and comments counts
      const postIds = (postsData || []).map(p => p.id);
      
      const { data: reactionsData } = await supabase
        .from('reactions')
        .select('post_id')
        .in('post_id', postIds);

      const reactionsMap = (reactionsData || []).reduce((acc, r) => {
        acc[r.post_id] = (acc[r.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const { data: commentsData } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds);

      const commentsMap = (commentsData || []).reduce((acc, c) => {
        acc[c.post_id] = (acc[c.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const posts = (postsData || []).map(p => ({
        ...p,
        profile: Array.isArray(p.profiles) ? p.profiles[0] : p.profiles,
        reactions_count: reactionsMap[p.id] || 0,
        comments_count: commentsMap[p.id] || 0
      }));

      // Search users
      const { data: usersData } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url, bio')
        .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
        .limit(10);

      setResults({
        posts,
        users: usersData || []
      });
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendingPosts = async () => {
    setLoading(true);

    try {
      // Get posts with most reactions in the last 7 days
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: reactionsData } = await supabase
        .from('reactions')
        .select('post_id')
        .gte('created_at', weekAgo.toISOString());

      // Count reactions per post
      const reactionCounts = (reactionsData || []).reduce((acc, r) => {
        acc[r.post_id] = (acc[r.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Sort by reaction count and get top posts
      const topPostIds = Object.entries(reactionCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 20)
        .map(([id]) => id);

      if (topPostIds.length === 0) {
        // Fall back to recent posts if no reactions
        const { data: recentPosts } = await supabase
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
            )
          `)
          .order('created_at', { ascending: false })
          .limit(20);

        setResults(prev => ({
          ...prev,
          posts: (recentPosts || []).map(p => ({
            ...p,
            profile: Array.isArray(p.profiles) ? p.profiles[0] : p.profiles,
            reactions_count: 0,
            comments_count: 0
          }))
        }));
        return;
      }

      const { data: postsData } = await supabase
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
          )
        `)
        .in('id', topPostIds);

      // Get comments counts
      const { data: commentsData } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', topPostIds);

      const commentsMap = (commentsData || []).reduce((acc, c) => {
        acc[c.post_id] = (acc[c.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const posts = (postsData || [])
        .map(p => ({
          ...p,
          profile: Array.isArray(p.profiles) ? p.profiles[0] : p.profiles,
          reactions_count: reactionCounts[p.id] || 0,
          comments_count: commentsMap[p.id] || 0
        }))
        .sort((a, b) => b.reactions_count - a.reactions_count);

      setResults(prev => ({ ...prev, posts }));
    } catch (error) {
      console.error('Error fetching trending:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults({ posts: [], users: [] });
  };

  return { results, loading, search, getTrendingPosts, clearResults };
};
