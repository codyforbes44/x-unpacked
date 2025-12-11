import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Bookmark, Flame, Lightbulb, Laugh, Frown, Sparkles, Repeat2, Trash2, MoreHorizontal } from 'lucide-react';
import { PostWithDetails } from '@/hooks/usePosts';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAIReply } from '@/hooks/useAI';
import AIReplySuggestions from '@/components/AIReplySuggestions';
import RepostModal from '@/components/RepostModal';
import DeletePostDialog from '@/components/DeletePostDialog';
import { TranslateButton } from '@/components/TranslateButton';
import { LinkPreview } from '@/components/LinkPreview';
import { PollDisplay } from '@/components/PollDisplay';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { SummarizeButton } from '@/components/SummarizeButton';
import { ViewsCounter } from '@/components/ViewsCounter';
import ShareButton from '@/components/ShareButton';
import HashtagText from '@/components/HashtagText';
import { toast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/hooks/useAuth';
import { useAuthPrompt } from '@/hooks/useAuthPrompt';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

type ReactionType = 'love' | 'funny' | 'insightful' | 'fire' | 'sad';

interface EnhancedPostProps {
  post: PostWithDetails & { is_verified?: boolean; has_poll?: boolean };
  onReact: (postId: string, reactionType: ReactionType) => void;
  onBookmark: (postId: string) => void;
  onCommentClick: (postId: string) => void;
  onRepost?: (postId: string) => Promise<boolean>;
  onQuote?: (postId: string, content: string) => Promise<boolean>;
  onDelete?: (postId: string) => Promise<boolean>;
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

// Extract URLs from content
const URL_REGEX = /(https?:\/\/[^\s]+)/g;
const extractFirstUrl = (text: string): string | null => {
  const matches = text.match(URL_REGEX);
  return matches?.[0] || null;
};

const EnhancedPost = ({ post, onReact, onBookmark, onCommentClick, onRepost, onQuote, onDelete }: EnhancedPostProps) => {
  const [showReactions, setShowReactions] = useState(false);
  const [showAIReply, setShowAIReply] = useState(false);
  const [showRepostModal, setShowRepostModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [repostLoading, setRepostLoading] = useState(false);
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const { suggestions, getSuggestions, clearSuggestions, loading: aiLoading } = useAIReply();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { promptAuth, AuthModal } = useAuthPrompt();
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const isOwnPost = user?.id === post.user_id;
  const totalReactions = post.reactions.reduce((sum, r) => sum + r.count, 0);
  const primaryReaction = post.reactions.find((r) => r.user_reacted) || post.reactions.find((r) => r.count > 0);
  const firstUrl = extractFirstUrl(post.content);
  const isVerified = (post as any).profile?.is_verified || false;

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

  const handleRepost = async () => {
    if (!onRepost) return false;
    setRepostLoading(true);
    const result = await onRepost(post.id);
    setRepostLoading(false);
    return result;
  };

  const handleQuote = async (content: string) => {
    if (!onQuote) return false;
    setRepostLoading(true);
    const result = await onQuote(post.id, content);
    setRepostLoading(false);
    return result;
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setDeleteLoading(true);
    await onDelete(post.id);
    setDeleteLoading(false);
    setShowDeleteDialog(false);
  };

  const handleReactClick = (type: ReactionType) => {
    if (!user) {
      promptAuth('react to posts');
      return;
    }
    onReact(post.id, type);
  };

  const handleBookmarkClick = () => {
    if (!user) {
      promptAuth('bookmark posts');
      return;
    }
    onBookmark(post.id);
  };

  const handleRepostClick = () => {
    if (!user) {
      promptAuth('repost');
      return;
    }
    setShowRepostModal(true);
  };

  const handleTouchStart = () => {
    if (!isMobile) return;
    isLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      setShowReactions(true);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    if (!isLongPress.current && isMobile && !showReactions) {
      if (primaryReaction) {
        handleReactClick(primaryReaction.reaction_type);
      } else {
        handleReactClick('love');
      }
    }
  };

  const handleReactionSelect = (type: ReactionType) => {
    handleReactClick(type);
    setShowReactions(false);
  };

  const displayContent = translatedContent || post.content;

  return (
    <article className="border-b border-border p-3 sm:p-4 hover:bg-muted/30 active:bg-muted/50 transition-colors">
      <div className="flex gap-2.5 sm:gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 sm:w-10 sm:h-10 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
            {post.profile?.avatar_url ? (
              <img src={post.profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-base sm:text-lg font-bold text-primary">
                {post.profile?.display_name?.[0] || post.profile?.username?.[0] || '?'}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
              <Link 
                to={`/profile/${post.profile?.username || post.user_id}`}
                className="font-bold text-foreground hover:underline text-sm sm:text-base truncate max-w-[120px] sm:max-w-none flex items-center gap-1"
              >
                {post.profile?.display_name || 'Anonymous'}
                {isVerified && <VerifiedBadge size="sm" />}
              </Link>
              <Link 
                to={`/profile/${post.profile?.username || post.user_id}`}
                className="text-muted-foreground text-sm truncate max-w-[100px] sm:max-w-none hover:underline"
              >
                @{post.profile?.username || 'unknown'}
              </Link>
              <span className="text-muted-foreground">·</span>
              <Link 
                to={`/post/${post.id}`}
                className="text-muted-foreground text-xs sm:text-sm flex-shrink-0 hover:underline"
              >
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </Link>
            </div>

            {/* More menu for own posts */}
            {isOwnPost && onDelete && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-1 rounded-full hover:bg-muted transition-colors">
                    <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => setShowDeleteDialog(true)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Post content */}
          <p className="mt-1.5 sm:mt-2 text-foreground whitespace-pre-wrap break-words text-sm sm:text-base">
            <HashtagText content={displayContent} />
          </p>

          {/* Translation & Summarize buttons */}
          <div className="flex items-center gap-2 mt-1">
            <TranslateButton
              text={post.content}
              onTranslate={setTranslatedContent}
              onClear={() => setTranslatedContent(null)}
              isTranslated={!!translatedContent}
            />
            <SummarizeButton content={post.content} />
          </div>

          {/* Image */}
          {post.image_url && (
            <div className="mt-2 sm:mt-3 rounded-xl sm:rounded-2xl overflow-hidden border border-border">
              <img src={post.image_url} alt="" className="w-full max-h-72 sm:max-h-96 object-cover" />
            </div>
          )}

          {/* Link Preview */}
          {firstUrl && !post.image_url && (
            <LinkPreview url={firstUrl} />
          )}

          {/* Poll Display */}
          <PollDisplay postId={post.id} />

          {/* Views Counter */}
          <div className="mt-2">
            <ViewsCounter postId={post.id} initialViews={(post as any).views_count || 0} />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between mt-2 sm:mt-3 max-w-md">
            {/* Comments */}
            <button
              onClick={() => onCommentClick(post.id)}
              className="flex items-center gap-1 sm:gap-1.5 text-muted-foreground hover:text-primary active:scale-95 transition-all group"
            >
              <div className="p-2 sm:p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <MessageCircle className="w-4 h-4 sm:w-4 sm:h-4" />
              </div>
              {post.comments_count > 0 && <span className="text-xs sm:text-sm">{formatNumber(post.comments_count)}</span>}
            </button>

            {/* Repost */}
            <button
              onClick={handleRepostClick}
              className={cn(
                'flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 group',
                post.reposted ? 'text-green-500' : 'text-muted-foreground hover:text-green-500'
              )}
            >
              <div className="p-2 sm:p-2 rounded-full group-hover:bg-green-500/10 transition-colors">
                <Repeat2 className="w-4 h-4 sm:w-4 sm:h-4" />
              </div>
              {post.reposts_count > 0 && <span className="text-xs sm:text-sm">{formatNumber(post.reposts_count)}</span>}
            </button>

            {/* Reactions */}
            <div
              className="relative"
              onMouseEnter={() => !isMobile && setShowReactions(true)}
              onMouseLeave={() => !isMobile && setShowReactions(false)}
            >
              <button
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onClick={() => {
                  if (!isMobile) {
                    if (primaryReaction) {
                      handleReactClick(primaryReaction.reaction_type);
                    } else {
                      handleReactClick('love');
                    }
                  }
                }}
                className={cn(
                  'flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 group',
                  primaryReaction?.user_reacted ? reactionConfig[primaryReaction.reaction_type].activeColor : 'text-muted-foreground hover:text-red-500'
                )}
              >
                <div className="p-2 sm:p-2 rounded-full group-hover:bg-red-500/10 transition-colors">
                  <Heart className={cn('w-4 h-4 sm:w-4 sm:h-4', primaryReaction?.user_reacted && 'fill-current')} />
                </div>
                {totalReactions > 0 && <span className="text-xs sm:text-sm">{formatNumber(totalReactions)}</span>}
              </button>

              {/* Reaction picker */}
              {showReactions && (
                <>
                  {isMobile && (
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowReactions(false)}
                    />
                  )}
                  <div className={cn(
                    "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-card border border-border rounded-full px-2 py-1.5 flex gap-0.5 sm:gap-1 shadow-xl animate-scale-in z-50",
                    isMobile && "fixed bottom-20 left-1/2 mb-0 px-3 py-2"
                  )}>
                    {(Object.entries(reactionConfig) as [ReactionType, typeof reactionConfig[ReactionType]][]).map(
                      ([type, config]) => {
                        const reaction = post.reactions.find((r) => r.reaction_type === type);
                        const Icon = config.icon;
                        return (
                          <button
                            key={type}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReactionSelect(type);
                            }}
                            className={cn(
                              'p-2 sm:p-2 rounded-full hover:bg-muted active:scale-110 transition-all',
                              reaction?.user_reacted && config.activeColor
                            )}
                            title={config.label}
                          >
                            <Icon className={cn('w-5 h-5 sm:w-5 sm:h-5', reaction?.user_reacted && 'fill-current')} />
                          </button>
                        );
                      }
                    )}
                  </div>
                </>
              )}
            </div>

            {/* AI Reply */}
            <button
              onClick={handleAIReply}
              className={cn(
                'flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 group',
                showAIReply ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              )}
            >
              <div className="p-2 sm:p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <Sparkles className="w-4 h-4 sm:w-4 sm:h-4" />
              </div>
            </button>

            {/* Bookmark */}
            <button
              onClick={handleBookmarkClick}
              className={cn(
                'flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95 group',
                post.bookmarked ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              )}
            >
              <div className="p-2 sm:p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                <Bookmark className={cn('w-4 h-4 sm:w-4 sm:h-4', post.bookmarked && 'fill-current')} />
              </div>
            </button>

            {/* Share */}
            <ShareButton 
              url={`/post/${post.id}`}
              title={`${post.profile?.display_name || 'Someone'} on Holly`}
              text={post.content.slice(0, 100)}
            />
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

      {/* Repost Modal */}
      <RepostModal
        open={showRepostModal}
        onClose={() => setShowRepostModal(false)}
        post={post}
        onRepost={handleRepost}
        onQuote={handleQuote}
        loading={repostLoading}
      />

      {/* Delete Dialog */}
      <DeletePostDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />

      <AuthModal />
    </article>
  );
};

export default EnhancedPost;
