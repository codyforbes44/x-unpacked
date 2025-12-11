import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export const useFollow = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const follow = async (targetUserId: string) => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to follow users',
        variant: 'destructive'
      });
      return { error: 'Not authenticated' };
    }

    if (user.id === targetUserId) {
      return { error: 'Cannot follow yourself' };
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('follows')
        .insert({
          follower_id: user.id,
          following_id: targetUserId
        });

      if (error) throw error;

      toast({
        title: 'Following',
        description: 'You are now following this user'
      });
      return { error: null };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to follow user',
        variant: 'destructive'
      });
      return { error };
    } finally {
      setLoading(false);
    }
  };

  const unfollow = async (targetUserId: string) => {
    if (!user) return { error: 'Not authenticated' };

    setLoading(true);
    try {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId);

      if (error) throw error;

      toast({
        title: 'Unfollowed',
        description: 'You have unfollowed this user'
      });
      return { error: null };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to unfollow user',
        variant: 'destructive'
      });
      return { error };
    } finally {
      setLoading(false);
    }
  };

  const checkIsFollowing = async (targetUserId: string) => {
    if (!user) return false;

    const { data } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', user.id)
      .eq('following_id', targetUserId)
      .maybeSingle();

    return !!data;
  };

  const getFollowers = async (userId: string) => {
    const { data, error } = await supabase
      .from('follows')
      .select(`
        follower_id,
        profiles!follows_follower_id_fkey (
          user_id,
          username,
          display_name,
          avatar_url
        )
      `)
      .eq('following_id', userId);

    if (error) {
      console.error('Error fetching followers:', error);
      return [];
    }

    return (data || []).map(f => f.profiles).filter(Boolean);
  };

  const getFollowing = async (userId: string) => {
    const { data, error } = await supabase
      .from('follows')
      .select(`
        following_id,
        profiles!follows_following_id_fkey (
          user_id,
          username,
          display_name,
          avatar_url
        )
      `)
      .eq('follower_id', userId);

    if (error) {
      console.error('Error fetching following:', error);
      return [];
    }

    return (data || []).map(f => f.profiles).filter(Boolean);
  };

  return { follow, unfollow, checkIsFollowing, getFollowers, getFollowing, loading };
};
