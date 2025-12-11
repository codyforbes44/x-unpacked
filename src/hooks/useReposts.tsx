import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Repost {
  id: string;
  user_id: string;
  post_id: string;
  quote_content: string | null;
  created_at: string;
}

export const useReposts = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const repost = async (postId: string) => {
    if (!user) {
      toast({ title: 'Please sign in to repost', variant: 'destructive' });
      return false;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('reposts').insert({
        user_id: user.id,
        post_id: postId,
      });

      if (error) {
        if (error.code === '23505') {
          toast({ title: 'Already reposted' });
          return false;
        }
        throw error;
      }

      toast({ title: 'Reposted!' });
      return true;
    } catch (error: any) {
      toast({ title: 'Error reposting', description: error.message, variant: 'destructive' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const quoteRepost = async (postId: string, quoteContent: string) => {
    if (!user) {
      toast({ title: 'Please sign in to quote', variant: 'destructive' });
      return false;
    }

    if (!quoteContent.trim()) {
      toast({ title: 'Quote content is required', variant: 'destructive' });
      return false;
    }

    setLoading(true);
    try {
      // First remove existing repost if any
      await supabase
        .from('reposts')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      const { error } = await supabase.from('reposts').insert({
        user_id: user.id,
        post_id: postId,
        quote_content: quoteContent,
      });

      if (error) throw error;

      toast({ title: 'Quote posted!' });
      return true;
    } catch (error: any) {
      toast({ title: 'Error quoting', description: error.message, variant: 'destructive' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const unrepost = async (postId: string) => {
    if (!user) return false;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('reposts')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      if (error) throw error;
      toast({ title: 'Repost removed' });
      return true;
    } catch (error: any) {
      toast({ title: 'Error removing repost', description: error.message, variant: 'destructive' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const checkReposted = async (postId: string): Promise<boolean> => {
    if (!user) return false;

    const { data } = await supabase
      .from('reposts')
      .select('id')
      .eq('user_id', user.id)
      .eq('post_id', postId)
      .maybeSingle();

    return !!data;
  };

  const getRepostCount = async (postId: string): Promise<number> => {
    const { count } = await supabase
      .from('reposts')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', postId);

    return count || 0;
  };

  return { repost, quoteRepost, unrepost, checkReposted, getRepostCount, loading };
};
