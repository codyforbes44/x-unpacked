import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface MutedUser {
  id: string;
  user_id: string;
  muted_user_id: string;
  created_at: string;
  profile?: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
}

export interface BlockedUser {
  id: string;
  user_id: string;
  blocked_user_id: string;
  created_at: string;
  profile?: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
}

export const useModerations = () => {
  const [mutedUsers, setMutedUsers] = useState<MutedUser[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [mutedIds, setMutedIds] = useState<Set<string>>(new Set());
  const [blockedIds, setBlockedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchModerations = async () => {
    if (!user) {
      setMutedUsers([]);
      setBlockedUsers([]);
      setMutedIds(new Set());
      setBlockedIds(new Set());
      setLoading(false);
      return;
    }

    try {
      const [mutedRes, blockedRes] = await Promise.all([
        supabase
          .from('muted_users')
          .select('*')
          .eq('user_id', user.id),
        supabase
          .from('blocked_users')
          .select('*')
          .eq('user_id', user.id),
      ]);

      const muted = mutedRes.data || [];
      const blocked = blockedRes.data || [];

      // Fetch profiles for muted/blocked users
      const allUserIds = [...muted.map(m => m.muted_user_id), ...blocked.map(b => b.blocked_user_id)];
      
      if (allUserIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, username, display_name, avatar_url')
          .in('user_id', allUserIds);

        const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

        setMutedUsers(muted.map(m => ({
          ...m,
          profile: profileMap.get(m.muted_user_id),
        })));

        setBlockedUsers(blocked.map(b => ({
          ...b,
          profile: profileMap.get(b.blocked_user_id),
        })));
      } else {
        setMutedUsers([]);
        setBlockedUsers([]);
      }

      setMutedIds(new Set(muted.map(m => m.muted_user_id)));
      setBlockedIds(new Set(blocked.map(b => b.blocked_user_id)));
    } catch (error) {
      console.error('Error fetching moderations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModerations();
  }, [user]);

  const muteUser = async (userId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('muted_users')
        .insert({
          user_id: user.id,
          muted_user_id: userId,
        });

      if (error) throw error;

      toast({
        title: "User muted",
        description: "You won't see their posts in your feed",
      });

      fetchModerations();
      return true;
    } catch (error: any) {
      if (error.code === '23505') {
        toast({ title: "Already muted" });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to mute user",
          variant: "destructive",
        });
      }
      return false;
    }
  };

  const unmuteUser = async (userId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('muted_users')
        .delete()
        .eq('user_id', user.id)
        .eq('muted_user_id', userId);

      if (error) throw error;

      toast({
        title: "User unmuted",
      });

      fetchModerations();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to unmute user",
        variant: "destructive",
      });
      return false;
    }
  };

  const blockUser = async (userId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('blocked_users')
        .insert({
          user_id: user.id,
          blocked_user_id: userId,
        });

      if (error) throw error;

      toast({
        title: "User blocked",
        description: "They won't be able to see your profile or posts",
      });

      fetchModerations();
      return true;
    } catch (error: any) {
      if (error.code === '23505') {
        toast({ title: "Already blocked" });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to block user",
          variant: "destructive",
        });
      }
      return false;
    }
  };

  const unblockUser = async (userId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('blocked_users')
        .delete()
        .eq('user_id', user.id)
        .eq('blocked_user_id', userId);

      if (error) throw error;

      toast({
        title: "User unblocked",
      });

      fetchModerations();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to unblock user",
        variant: "destructive",
      });
      return false;
    }
  };

  const isUserMuted = (userId: string): boolean => mutedIds.has(userId);
  const isUserBlocked = (userId: string): boolean => blockedIds.has(userId);

  return {
    mutedUsers,
    blockedUsers,
    loading,
    muteUser,
    unmuteUser,
    blockUser,
    unblockUser,
    isUserMuted,
    isUserBlocked,
    refetch: fetchModerations,
  };
};
