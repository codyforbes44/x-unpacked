import { useState, useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useAuthPrompt } from '@/hooks/useAuthPrompt';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, Reply, X } from 'lucide-react';

interface Profile {
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  parent_id: string | null;
  profile: Profile | null;
}

interface CommentsDialogProps {
  postId: string | null;
  open: boolean;
  onClose: () => void;
}

const CommentsDialog = ({ postId, open, onClose }: CommentsDialogProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { promptAuth, AuthModal } = useAuthPrompt();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const fetchComments = async () => {
    if (!postId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Fetch profiles for each comment
      const commentsWithProfiles = await Promise.all(
        (data || []).map(async (comment) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('username, display_name, avatar_url')
            .eq('user_id', comment.user_id)
            .maybeSingle();

          return {
            ...comment,
            profile: profileData,
          };
        })
      );

      setComments(commentsWithProfiles);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && postId) {
      fetchComments();
    }
  }, [open, postId]);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    
    if (!user) {
      promptAuth('post a comment');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('comments').insert({
        post_id: postId,
        user_id: user.id,
        content: newComment.trim(),
        parent_id: replyingTo,
      });

      if (error) throw error;
      setNewComment('');
      setReplyingTo(null);
      fetchComments();
      toast({ title: 'Comment added!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = (commentId: string) => {
    if (!user) {
      promptAuth('reply to comments');
      return;
    }
    setReplyingTo(commentId);
  };

  const topLevelComments = comments.filter((c) => !c.parent_id);
  const getReplies = (commentId: string) => comments.filter((c) => c.parent_id === commentId);

  const renderComment = (comment: Comment, depth = 0) => (
    <div key={comment.id} className={`${depth > 0 ? 'ml-6 sm:ml-8 border-l border-border pl-3 sm:pl-4' : ''}`}>
      <div className="py-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            {comment.profile?.avatar_url ? (
              <img src={comment.profile.avatar_url} alt="" className="w-full h-full object-cover rounded-full" />
            ) : (
              <span className="text-xs sm:text-sm font-bold text-primary">
                {comment.profile?.display_name?.[0] || '?'}
              </span>
            )}
          </div>
          <span className="font-semibold text-foreground text-sm">{comment.profile?.display_name || 'Anonymous'}</span>
          <span className="text-muted-foreground text-xs sm:text-sm">@{comment.profile?.username || 'unknown'}</span>
          <span className="text-muted-foreground text-xs">·</span>
          <span className="text-muted-foreground text-xs">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </span>
        </div>
        <p className="mt-1.5 sm:mt-2 text-foreground text-sm">{comment.content}</p>
        <button
          onClick={() => handleReply(comment.id)}
          className="mt-2 text-xs sm:text-sm text-primary hover:underline active:opacity-70 flex items-center gap-1"
        >
          <Reply className="w-3 h-3" /> Reply
        </button>
      </div>
      {getReplies(comment.id).map((reply) => renderComment(reply, depth + 1))}
    </div>
  );

  const CommentsContent = () => (
    <div className="flex flex-col h-full max-h-[80vh] sm:max-h-[70vh]">
      <div className="flex-1 overflow-y-auto px-4 sm:px-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground">No comments yet. Be the first!</p>
        ) : (
          <div className="divide-y divide-border">
            {topLevelComments.map((comment) => renderComment(comment))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border bg-background sticky bottom-0">
        {replyingTo && (
          <div className="mb-2 text-sm text-muted-foreground flex items-center gap-2">
            Replying to comment
            <button onClick={() => setReplyingTo(null)} className="text-primary hover:underline">
              Cancel
            </button>
          </div>
        )}
        <Textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={user ? "Write a comment..." : "Sign in to comment..."}
          className="mb-2 min-h-[80px] text-base"
        />
        <Button 
          onClick={handleSubmit} 
          disabled={!newComment.trim() || submitting} 
          className="w-full h-11"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Post Comment'}
        </Button>
      </div>
      <AuthModal />
    </div>
  );

  // Mobile: Use Drawer
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
        <DrawerContent className="max-h-[90vh]">
          <DrawerHeader className="border-b border-border">
            <div className="flex items-center justify-between">
              <DrawerTitle>Comments</DrawerTitle>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                <X className="w-5 h-5" />
              </Button>
            </div>
          </DrawerHeader>
          <CommentsContent />
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop: Use Dialog
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        <DialogHeader className="p-4 sm:p-6 pb-0">
          <DialogTitle>Comments</DialogTitle>
        </DialogHeader>
        <CommentsContent />
      </DialogContent>
    </Dialog>
  );
};

export default CommentsDialog;
