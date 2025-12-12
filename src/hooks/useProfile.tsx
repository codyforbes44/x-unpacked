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

export const useProfile = (userId?: string) => {
  const [profile, setProfile] = useState<ProfileWithStats | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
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
  }, [targetUserId, user]);

  return { 
    profile, 
    posts, 
    loading, 
    updateProfile, 
    uploadAvatar,
    uploadCover,
    refetch: fetchProfile 
  };
};
