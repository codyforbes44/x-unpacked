import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Story {
  id: string;
  user_id: string;
  image_url: string;
  caption?: string;
  expires_at: string;
  created_at: string;
  profile?: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
  viewed?: boolean;
  views_count?: number;
}

export interface StoryGroup {
  user_id: string;
  profile: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
  stories: Story[];
  has_unviewed: boolean;
}

export const useStories = () => {
  const [stories, setStories] = useState<StoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchStories = async () => {
    try {
      const { data: storiesData, error } = await supabase
        .from('stories')
        .select('*')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get profile data for story owners
      const userIds = [...new Set(storiesData?.map(s => s.user_id) || [])];
      let profileMap = new Map<string, any>();
      
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, username, display_name, avatar_url')
          .in('user_id', userIds);
        
        profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);
      }

      if (error) throw error;

      // Get viewed stories for current user
      let viewedStoryIds: string[] = [];
      if (user) {
        const { data: views } = await supabase
          .from('story_views')
          .select('story_id')
          .eq('viewer_id', user.id);
        viewedStoryIds = views?.map(v => v.story_id) || [];
      }

      // Group stories by user
      const grouped: Record<string, StoryGroup> = {};
      
      storiesData?.forEach((story: any) => {
        const userId = story.user_id;
        const profile = profileMap.get(userId);
        
        if (!grouped[userId]) {
          grouped[userId] = {
            user_id: userId,
            profile: profile || {
              username: 'unknown',
              display_name: 'Unknown',
              avatar_url: null,
            },
            stories: [],
            has_unviewed: false,
          };
        }
        
        const storyWithView = {
          ...story,
          profile: profile || grouped[userId].profile,
          viewed: viewedStoryIds.includes(story.id),
        };
        
        grouped[userId].stories.push(storyWithView);
        if (!storyWithView.viewed) {
          grouped[userId].has_unviewed = true;
        }
      });

      // Sort: current user first, then by unviewed status
      const sortedGroups = Object.values(grouped).sort((a, b) => {
        if (user) {
          if (a.user_id === user.id) return -1;
          if (b.user_id === user.id) return 1;
        }
        if (a.has_unviewed && !b.has_unviewed) return -1;
        if (!a.has_unviewed && b.has_unviewed) return 1;
        return 0;
      });

      setStories(sortedGroups);
    } catch (error) {
      console.error('Error fetching stories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, [user]);

  const createStory = async (imageUrl: string, caption?: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to create a story",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('stories')
        .insert({
          user_id: user.id,
          image_url: imageUrl,
          caption,
        });

      if (error) throw error;

      toast({
        title: "Story posted!",
        description: "Your story will be visible for 24 hours",
      });

      fetchStories();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create story",
        variant: "destructive",
      });
      return false;
    }
  };

  const viewStory = async (storyId: string): Promise<void> => {
    if (!user) return;

    try {
      await supabase
        .from('story_views')
        .insert({
          story_id: storyId,
          viewer_id: user.id,
        });
    } catch {
      // Ignore duplicate view errors
    }
  };

  const deleteStory = async (storyId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('stories')
        .delete()
        .eq('id', storyId)
        .eq('user_id', user.id);

      if (error) throw error;

      fetchStories();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete story",
        variant: "destructive",
      });
      return false;
    }
  };

  const getStoryViews = async (storyId: string): Promise<number> => {
    const { count } = await supabase
      .from('story_views')
      .select('*', { count: 'exact', head: true })
      .eq('story_id', storyId);
    
    return count || 0;
  };

  return {
    stories,
    loading,
    createStory,
    viewStory,
    deleteStory,
    getStoryViews,
    refetch: fetchStories,
  };
};
