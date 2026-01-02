import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface ProfileWithStats extends Profile {
  followers_count: number;
  following_count: number;
  posts_count: number;
  is_following: boolean;
  is_own_profile: boolean;
}

export interface Reply {
  id: string;
  content: string;
  created_at: string;
  post_id: string;
  post: {
    id: string;
    content: string;
    user_id: string;
    profile: {
      username: string;
      display_name: string | null;
      avatar_url: string | null;
    };
  };
}

export const useProfile = (userId?: string) => {
  const [profile, setProfile] = useState<ProfileWithStats | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [likedPosts, setLikedPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const targetUserId = userId || user?.id;

  const fetchProfile = async () => {
    if (!targetUserId) {
      setLoading(false);
      return;
    }

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        setProfile(null);
        setLoading(false);
        return;
      }

      // Fetch followers count
      const { count: followersCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', targetUserId);

      // Fetch following count
      const { count: followingCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', targetUserId);

      // Fetch posts count
      const { count: postsCount } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', targetUserId);

      // Check if current user is following
      let isFollowing = false;
      if (user && user.id !== targetUserId) {
        const { data: followData } = await supabase
          .from('follows')
          .select('id')
          .eq('follower_id', user.id)
          .eq('following_id', targetUserId)
          .maybeSingle();
        isFollowing = !!followData;
      }

      setProfile({
        ...profileData,
        followers_count: followersCount || 0,
        following_count: followingCount || 0,
        posts_count: postsCount || 0,
        is_following: isFollowing,
        is_own_profile: user?.id === targetUserId
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    if (!targetUserId) return;

    try {
      const { data, error } = await supabase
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
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get comments count
      const postIds = (data || []).map(p => p.id);
      const { data: commentsData } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds);

      const commentsCountMap = (commentsData || []).reduce((acc, c) => {
        acc[c.post_id] = (acc[c.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Get bookmarks for current user
      let bookmarksSet = new Set<string>();
      if (user) {
        const { data: bookmarksData } = await supabase
          .from('bookmarks')
          .select('post_id')
          .eq('user_id', user.id)
          .in('post_id', postIds);
        bookmarksSet = new Set((bookmarksData || []).map(b => b.post_id));
      }

      const enrichedPosts = (data || []).map(post => ({
        ...post,
        profile: Array.isArray(post.profiles) ? post.profiles[0] : post.profiles,
        comments_count: commentsCountMap[post.id] || 0,
        is_bookmarked: bookmarksSet.has(post.id)
      }));

      setPosts(enrichedPosts);
    } catch (error) {
      console.error('Error fetching user posts:', error);
    }
  };

  const fetchUserReplies = async () => {
    if (!targetUserId) return;

    try {
      // Fetch comments by this user with the parent post info
      const { data: commentsData, error } = await supabase
        .from('comments')
        .select(`
          id,
          content,
          created_at,
          post_id
        `)
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!commentsData || commentsData.length === 0) {
        setReplies([]);
        return;
      }

      // Get unique post IDs
      const postIds = [...new Set(commentsData.map(c => c.post_id))];

      // Fetch the parent posts with their profiles
      const { data: postsData } = await supabase
        .from('posts')
        .select('id, content, user_id')
        .in('id', postIds);

      if (!postsData) {
        setReplies([]);
        return;
      }

      // Get unique user IDs from posts
      const userIds = [...new Set(postsData.map(p => p.user_id))];

      // Fetch profiles for post authors
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url')
        .in('user_id', userIds);

      const profilesMap = (profilesData || []).reduce((acc, p) => {
        acc[p.user_id] = p;
        return acc;
      }, {} as Record<string, any>);

      const postsMap = (postsData || []).reduce((acc, p) => {
        acc[p.id] = {
          ...p,
          profile: profilesMap[p.user_id] || { username: 'unknown', display_name: null, avatar_url: null }
        };
        return acc;
      }, {} as Record<string, any>);

      const enrichedReplies: Reply[] = commentsData.map(comment => ({
        ...comment,
        post: postsMap[comment.post_id]
      })).filter(r => r.post);

      setReplies(enrichedReplies);
    } catch (error) {
      console.error('Error fetching user replies:', error);
    }
  };

  const fetchUserLikes = async () => {
    if (!targetUserId) return;

    try {
      // Fetch reactions by this user
      const { data: reactionsData, error } = await supabase
        .from('reactions')
        .select('post_id, created_at')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!reactionsData || reactionsData.length === 0) {
        setLikedPosts([]);
        return;
      }

      // Get unique post IDs
      const postIds = [...new Set(reactionsData.map(r => r.post_id))];

      // Fetch the posts
      const { data: postsData } = await supabase
        .from('posts')
        .select(`
          id,
          content,
          image_url,
          created_at,
          user_id,
          reactions (
            id,
            user_id,
            reaction_type
          )
        `)
        .in('id', postIds);

      if (!postsData) {
        setLikedPosts([]);
        return;
      }

      // Get unique user IDs from posts
      const userIds = [...new Set(postsData.map(p => p.user_id))];

      // Fetch profiles for post authors
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url')
        .in('user_id', userIds);

      const profilesMap = (profilesData || []).reduce((acc, p) => {
        acc[p.user_id] = p;
        return acc;
      }, {} as Record<string, any>);

      // Get comments count for each post
      const { data: commentsData } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds);

      const commentsCountMap = (commentsData || []).reduce((acc, c) => {
        acc[c.post_id] = (acc[c.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Get bookmarks for current user
      let bookmarksSet = new Set<string>();
      if (user) {
        const { data: bookmarksData } = await supabase
          .from('bookmarks')
          .select('post_id')
          .eq('user_id', user.id)
          .in('post_id', postIds);
        bookmarksSet = new Set((bookmarksData || []).map(b => b.post_id));
      }

      // Order by reaction created_at
      const reactionOrder = reactionsData.reduce((acc, r, idx) => {
        acc[r.post_id] = idx;
        return acc;
      }, {} as Record<string, number>);

      const enrichedPosts = postsData
        .map(post => ({
          ...post,
          profile: profilesMap[post.user_id] || { username: 'unknown', display_name: null, avatar_url: null },
          comments_count: commentsCountMap[post.id] || 0,
          is_bookmarked: bookmarksSet.has(post.id)
        }))
        .sort((a, b) => reactionOrder[a.id] - reactionOrder[b.id]);

      setLikedPosts(enrichedPosts);
    } catch (error) {
      console.error('Error fetching user likes:', error);
    }
  };

  const updateProfile = async (updates: Partial<Pick<Profile, 'display_name' | 'bio' | 'avatar_url' | 'cover_url'>>) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) throw error;

      setProfile(prev => prev ? { ...prev, ...updates } : null);
      toast({
        title: 'Success',
        description: 'Profile updated successfully'
      });
      return { error: null };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        variant: 'destructive'
      });
      return { error };
    }
  };

  const uploadCover = async (file: File) => {
    if (!user) return { url: null, error: 'Not authenticated' };

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('covers')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('covers')
        .getPublicUrl(fileName);

      await updateProfile({ cover_url: publicUrl });
      return { url: publicUrl, error: null };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to upload cover photo',
        variant: 'destructive'
      });
      return { url: null, error };
    }
  };

  const uploadAvatar = async (file: File) => {
    if (!user) return { url: null, error: 'Not authenticated' };

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      await updateProfile({ avatar_url: publicUrl });
      return { url: publicUrl, error: null };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to upload avatar',
        variant: 'destructive'
      });
      return { url: null, error };
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchUserPosts();
    fetchUserReplies();
    fetchUserLikes();
  }, [targetUserId, user]);

  return { 
    profile, 
    posts,
    replies,
    likedPosts,
    loading, 
    updateProfile, 
    uploadAvatar,
    uploadCover,
    refetch: fetchProfile 
  };
};
