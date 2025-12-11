import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const DEBOUNCE_MS = 2000;
const viewedPosts = new Set<string>();

export const useViews = () => {
  const { user } = useAuth();
  const timeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const trackView = (postId: string) => {
    // Skip if already viewed in this session
    if (viewedPosts.has(postId)) return;

    // Debounce to prevent spam
    if (timeoutRef.current.has(postId)) {
      clearTimeout(timeoutRef.current.get(postId)!);
    }

    const timeout = setTimeout(async () => {
      try {
        const sessionId = sessionStorage.getItem('session_id') || 
          (() => {
            const id = crypto.randomUUID();
            sessionStorage.setItem('session_id', id);
            return id;
          })();

        await supabase.from('post_views').insert({
          post_id: postId,
          user_id: user?.id || null,
          session_id: sessionId,
        });

        viewedPosts.add(postId);
      } catch {
        // Silently fail - view tracking is not critical
      }

      timeoutRef.current.delete(postId);
    }, DEBOUNCE_MS);

    timeoutRef.current.set(postId, timeout);
  };

  const getViewCount = async (postId: string): Promise<number> => {
    try {
      const { data } = await supabase
        .from('posts')
        .select('views_count')
        .eq('id', postId)
        .single();

      return data?.views_count || 0;
    } catch {
      return 0;
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup timeouts on unmount
      timeoutRef.current.forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  return {
    trackView,
    getViewCount,
  };
};
