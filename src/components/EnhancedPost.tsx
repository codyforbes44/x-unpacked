import { useState } from 'react';
import { Heart, MessageCircle, Bookmark, Share, Flame, Lightbulb, Laugh, Frown, Sparkles } from 'lucide-react';
import { PostWithDetails } from '@/hooks/usePosts';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAIReply } from '@/hooks/useAI';
import AIReplySuggestions from '@/components/AIReplySuggestions';
import { toast } from '@/hooks/use-toast';

type ReactionType = 'love' | 'funny' | 'insightful' | 'fire' | 'sad';

interface EnhancedPostProps {
  post: PostWithDetails;
  onReact: (postId: string, reactionType: ReactionType) => void;
  onBookmark: (postId: string) => void;
  onCommentClick: (postId: string) => void;
}

const reactionConfig: Record<ReactionType, { icon: typeof Heart; label: string; activeColor: string }> = {
  love: { icon: Heart, label: 'Love', activeColor: 'text-red-500' },
  funny: { icon: Laugh, label: 'Funny', activeColor: 'text-yellow-500' },
  insightful: { icon: Lightbulb, label: 'Insightful', activeColor: 'text-blue-400' },
  fire: { icon: Flame, label: 'Fire', activeColor: 'text-orange-500' },
  sad: { icon: Frown, label: 'Sad', activeColor: 'text-purple-400' },
};

const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

const EnhancedPost = ({ post, onReact, onBookmark, onCommentClick }: EnhancedPostProps) => {
  const [showReactions, setShowReactions] = useState(false);
  const [showAIReply, setShowAIReply] = useState(false);
  const { suggestions, getSuggestions, clearSuggestions, loading: aiLoading } = useAIReply();

  const totalReactions = post.reactions.reduce((sum, r) => sum + r.count, 0);
  const primaryReaction = post.reactions.find((r) => r.user_reacted) || post.reactions.find((r) => r.count > 0);

  const handleAIReply = async () => {
    if (showAIReply) {
      setShowAIReply(false);
      clearSuggestions();
    } else {
      setShowAIReply(true);
      await getSuggestions(post.content);
    }
  };

  const handleSelectSuggestion = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Reply copied!', description: 'Paste it in your reply' });
    setShowAIReply(false);
    clearSuggestions();
  };

  return (
    <article className="border-b border-border p-4 hover:bg-muted/30 transition-colors">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
            {post.profile?.avatar_url ? (
              <img src={post.profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg font-bold text-primary">
                {post.profile?.display_name?.[0] || post.profile?.username?.[0] || '?'}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-foreground hover:underline cursor-pointer">
              {post.profile?.display_name || 'Anonymous'}
            </span>
            <span className="text-muted-foreground">@{post.profile?.username || 'unknown'}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground text-sm">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </span>
          </div>

          {/* Post content */}
          <p className="mt-2 text-foreground whitespace-pre-wrap break-words">{post.content}</p>

          {/* Image */}
          {post.image_url && (
            <div className="mt-3 rounded-2xl overflow-hidden border border-border">
              <img src={post.image_url} alt="" className="w-full max-h-96 object-cover" />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-3 max-w-md">
            {/* Comments */}
            <button
              onClick={() => onCommentClick(post.id)}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors group"
            >
              <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </div>
              {post.comments_count > 0 && <span className="text-sm">{formatNumber(post.comments_count)}</span>}
            </button>

            {/* Reactions */}
            <div
              className="relative"
              onMouseEnter={() => setShowReactions(true)}
              onMouseLeave={() => setShowReactions(false)}
            >
              <button
                onClick={() => primaryReaction && onReact(post.id, primaryReaction.reaction_type)}
                className={cn(
                  'flex items-center gap-1.5 transition-colors group',
                  primaryReaction?.user_reacted ? reactionConfig[primaryReaction.reaction_type].activeColor : 'text-muted-foreground hover:text-red-500'
                )}
              >
                <div className="p-2 rounded-full group-hover:bg-red-500/10 transition-colors">
                  <Heart className={cn('w-4 h-4', primaryReaction?.user_reacted && 'fill-current')} />
                </div>
                {totalReactions > 0 && <span className="text-sm">{formatNumber(totalReactions)}</span>}
              </button>

              {/* Reaction picker */}
              {showReactions && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-card border border-border rounded-full px-2 py-1 flex gap-1 shadow-xl animate-scale-in z-10">
                  {(Object.entries(reactionConfig) as [ReactionType, typeof reactionConfig[ReactionType]][]).map(
                    ([type, config]) => {
                      const reaction = post.reactions.find((r) => r.reaction_type === type);
                      const Icon = config.icon;
                      return (
                        <button
                          key={type}
                          onClick={(e) => {
                            e.stopPropagation();
                            onReact(post.id, type);
                          }}
                          className={cn(
                            'p-2 rounded-full hover:bg-muted transition-all hover:scale-125',
                            reaction?.user_reacted && config.activeColor
                          )}
                          title={config.label}
                        >
                          <Icon className={cn('w-5 h-5', reaction?.user_reacted && 'fill-current')} />
                        </button>
                      );
                    }
                  )}
                </div>
              )}
            </div>

            {/* AI Reply */}
            <button
              onClick={handleAIReply}
              className={cn(
                'flex items-center gap-1.5 transition-colors group',
                showAIReply ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              )}
            >
              <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onBookmark(post.id)}
              className={cn(
                'flex items-center gap-1.5 transition-colors group',
                post.bookmarked ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              )}
            >
              <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <Bookmark className={cn('w-4 h-4', post.bookmarked && 'fill-current')} />
              </div>
            </button>

            {/* Share */}
            <button className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors group">
              <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <Share className="w-4 h-4" />
              </div>
            </button>
          </div>

          {/* AI Reply Suggestions */}
          {showAIReply && (
            <AIReplySuggestions 
              suggestions={suggestions} 
              loading={aiLoading} 
              onSelect={handleSelectSuggestion} 
            />
          )}
        </div>
      </div>
    </article>
  );
};

export default EnhancedPost;
