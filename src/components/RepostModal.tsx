import { useState } from 'react';
import { Repeat2, Quote } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { PostWithDetails } from '@/hooks/usePosts';
import { formatDistanceToNow } from 'date-fns';

interface RepostModalProps {
  open: boolean;
  onClose: () => void;
  post: PostWithDetails;
  onRepost: () => Promise<boolean>;
  onQuote: (content: string) => Promise<boolean>;
  loading?: boolean;
}

const RepostModal = ({ open, onClose, post, onRepost, onQuote, loading }: RepostModalProps) => {
  const [mode, setMode] = useState<'choose' | 'quote'>('choose');
  const [quoteContent, setQuoteContent] = useState('');

  const handleRepost = async () => {
    const success = await onRepost();
    if (success) {
      onClose();
    }
  };

  const handleQuote = async () => {
    const success = await onQuote(quoteContent);
    if (success) {
      setQuoteContent('');
      setMode('choose');
      onClose();
    }
  };

  const handleClose = () => {
    setMode('choose');
    setQuoteContent('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === 'choose' ? 'Repost' : 'Quote Post'}</DialogTitle>
        </DialogHeader>

        {mode === 'choose' ? (
          <div className="space-y-3">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 h-14"
              onClick={handleRepost}
              disabled={loading}
            >
              <Repeat2 className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Repost</div>
                <div className="text-sm text-muted-foreground">Share instantly to your followers</div>
              </div>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 h-14"
              onClick={() => setMode('quote')}
            >
              <Quote className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Quote</div>
                <div className="text-sm text-muted-foreground">Add your thoughts</div>
              </div>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Textarea
              value={quoteContent}
              onChange={(e) => setQuoteContent(e.target.value)}
              placeholder="Add your comment..."
              className="min-h-[100px] resize-none"
              maxLength={500}
            />

            {/* Original post preview */}
            <div className="border border-border rounded-lg p-3 bg-muted/30">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-xs font-bold text-primary">
                    {post.profile?.display_name?.[0] || '?'}
                  </span>
                </div>
                <span className="font-medium text-sm">{post.profile?.display_name}</span>
                <span className="text-muted-foreground text-xs">
                  · {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                </span>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3">{post.content}</p>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setMode('choose')}>
                Back
              </Button>
              <Button onClick={handleQuote} disabled={loading || !quoteContent.trim()}>
                Quote
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RepostModal;
