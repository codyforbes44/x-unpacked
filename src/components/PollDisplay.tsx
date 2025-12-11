import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { usePolls, Poll } from '@/hooks/usePolls';
import { useAuth } from '@/hooks/useAuth';
import { Check } from 'lucide-react';

interface PollDisplayProps {
  postId: string;
}

export const PollDisplay = ({ postId }: PollDisplayProps) => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const { getPoll, vote } = usePolls();
  const { user } = useAuth();

  useEffect(() => {
    const fetchPoll = async () => {
      const data = await getPoll(postId);
      setPoll(data);
      setLoading(false);
    };
    fetchPoll();
  }, [postId]);

  const handleVote = async (optionId: string) => {
    if (!poll || poll.user_vote) return;
    
    const success = await vote(poll.id, optionId);
    if (success) {
      // Refresh poll data
      const updated = await getPoll(postId);
      setPoll(updated);
    }
  };

  if (loading || !poll) return null;

  const isExpired = new Date(poll.ends_at) < new Date();
  const hasVoted = !!poll.user_vote;
  const showResults = hasVoted || isExpired;

  const getPercentage = (votes: number) => {
    if (poll.total_votes === 0) return 0;
    return Math.round((votes / poll.total_votes) * 100);
  };

  const timeRemaining = () => {
    const diff = new Date(poll.ends_at).getTime() - Date.now();
    if (diff <= 0) return 'Final results';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h left`;
    if (hours > 0) return `${hours}h left`;
    
    const mins = Math.floor(diff / (1000 * 60));
    return `${mins}m left`;
  };

  return (
    <div className="mt-3 border border-border rounded-xl p-4 bg-muted/20">
      <p className="font-medium mb-3">{poll.question}</p>

      <div className="space-y-2">
        {poll.options.map((option) => {
          const percentage = getPercentage(option.votes_count);
          const isUserVote = poll.user_vote === option.id;
          const isWinning = showResults && 
            option.votes_count === Math.max(...poll.options.map(o => o.votes_count)) &&
            option.votes_count > 0;

          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={showResults || !user}
              className={cn(
                "w-full relative overflow-hidden rounded-lg border transition-all",
                showResults 
                  ? "cursor-default border-border" 
                  : "hover:border-primary cursor-pointer border-border/50",
                isUserVote && "border-primary"
              )}
            >
              {showResults && (
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 transition-all",
                    isWinning ? "bg-primary/20" : "bg-muted"
                  )}
                  style={{ width: `${percentage}%` }}
                />
              )}
              
              <div className="relative flex items-center justify-between p-3">
                <div className="flex items-center gap-2">
                  {isUserVote && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                  <span className={cn(
                    "text-sm",
                    isWinning && "font-semibold"
                  )}>
                    {option.option_text}
                  </span>
                </div>
                
                {showResults && (
                  <span className={cn(
                    "text-sm font-medium",
                    isWinning && "text-primary"
                  )}>
                    {percentage}%
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
        <span>{poll.total_votes} {poll.total_votes === 1 ? 'vote' : 'votes'}</span>
        <span>{timeRemaining()}</span>
      </div>
    </div>
  );
};
