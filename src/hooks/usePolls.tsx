import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Poll {
  id: string;
  post_id: string;
  question: string;
  ends_at: string;
  created_at: string;
  options: PollOption[];
  user_vote?: string;
  total_votes: number;
}

export interface PollOption {
  id: string;
  poll_id: string;
  option_text: string;
  position: number;
  votes_count: number;
}

export const usePolls = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const createPoll = async (postId: string, question: string, options: string[], endsAt: Date): Promise<boolean> => {
    if (!user) return false;

    setLoading(true);
    try {
      const { data: poll, error: pollError } = await supabase
        .from('polls')
        .insert({
          post_id: postId,
          question,
          ends_at: endsAt.toISOString(),
        })
        .select()
        .single();

      if (pollError) throw pollError;

      const optionsToInsert = options.map((text, index) => ({
        poll_id: poll.id,
        option_text: text,
        position: index,
      }));

      const { error: optionsError } = await supabase
        .from('poll_options')
        .insert(optionsToInsert);

      if (optionsError) throw optionsError;

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create poll",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getPoll = async (postId: string): Promise<Poll | null> => {
    try {
      const { data: poll, error: pollError } = await supabase
        .from('polls')
        .select('*')
        .eq('post_id', postId)
        .maybeSingle();

      if (pollError || !poll) return null;

      const { data: options } = await supabase
        .from('poll_options')
        .select('*')
        .eq('poll_id', poll.id)
        .order('position');

      const { data: votes } = await supabase
        .from('poll_votes')
        .select('option_id')
        .eq('poll_id', poll.id);

      let userVote: string | undefined;
      if (user) {
        const { data: userVoteData } = await supabase
          .from('poll_votes')
          .select('option_id')
          .eq('poll_id', poll.id)
          .eq('user_id', user.id)
          .maybeSingle();
        userVote = userVoteData?.option_id;
      }

      const voteCounts: Record<string, number> = {};
      votes?.forEach(v => {
        voteCounts[v.option_id] = (voteCounts[v.option_id] || 0) + 1;
      });

      const optionsWithCounts: PollOption[] = (options || []).map(opt => ({
        ...opt,
        votes_count: voteCounts[opt.id] || 0,
      }));

      return {
        ...poll,
        options: optionsWithCounts,
        user_vote: userVote,
        total_votes: votes?.length || 0,
      };
    } catch {
      return null;
    }
  };

  const vote = async (pollId: string, optionId: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to vote",
        variant: "destructive",
      });
      return false;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('poll_votes')
        .insert({
          poll_id: pollId,
          option_id: optionId,
          user_id: user.id,
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Already voted",
            description: "You've already voted on this poll",
          });
        } else {
          throw error;
        }
        return false;
      }

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to vote",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeVote = async (pollId: string): Promise<boolean> => {
    if (!user) return false;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('poll_votes')
        .delete()
        .eq('poll_id', pollId)
        .eq('user_id', user.id);

      if (error) throw error;
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove vote",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    createPoll,
    getPoll,
    vote,
    removeVote,
    loading,
  };
};
