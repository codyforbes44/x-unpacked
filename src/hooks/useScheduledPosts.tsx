import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface ScheduledPost {
  id: string;
  user_id: string;
  content: string;
  image_url?: string;
  scheduled_for: string;
  status: 'pending' | 'published' | 'failed';
  published_post_id?: string;
  created_at: string;
}

export const useScheduledPosts = () => {
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchScheduledPosts = async () => {
    if (!user) {
      setScheduledPosts([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('scheduled_posts')
        .select('*')
        .eq('user_id', user.id)
        .order('scheduled_for', { ascending: true });

      if (error) throw error;
      setScheduledPosts(data as ScheduledPost[] || []);
    } catch (error) {
      console.error('Error fetching scheduled posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScheduledPosts();
  }, [user]);

  const schedulePost = async (
    content: string, 
    scheduledFor: Date, 
    imageUrl?: string
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to schedule a post",
        variant: "destructive",
      });
      return false;
    }

    if (scheduledFor <= new Date()) {
      toast({
        title: "Invalid time",
        description: "Please select a future date and time",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .insert({
          user_id: user.id,
          content,
          image_url: imageUrl,
          scheduled_for: scheduledFor.toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Post scheduled!",
        description: `Your post will be published on ${scheduledFor.toLocaleString()}`,
      });

      fetchScheduledPosts();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule post",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateScheduledPost = async (
    id: string,
    updates: Partial<Pick<ScheduledPost, 'content' | 'image_url' | 'scheduled_for'>>
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .eq('status', 'pending');

      if (error) throw error;

      toast({
        title: "Updated",
        description: "Scheduled post updated successfully",
      });

      fetchScheduledPosts();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update scheduled post",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteScheduledPost = async (id: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Deleted",
        description: "Scheduled post removed",
      });

      fetchScheduledPosts();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete scheduled post",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    scheduledPosts,
    loading,
    schedulePost,
    updateScheduledPost,
    deleteScheduledPost,
    refetch: fetchScheduledPosts,
  };
};
