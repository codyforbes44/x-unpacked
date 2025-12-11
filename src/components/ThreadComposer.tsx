import { useState } from 'react';
import { Sparkles, Loader2, Plus, Trash2, Send } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ThreadComposerProps {
  onPostThread: (posts: string[]) => Promise<boolean>;
  disabled?: boolean;
}

const ThreadComposer = ({ onPostThread, disabled }: ThreadComposerProps) => {
  const [open, setOpen] = useState(false);
  const [idea, setIdea] = useState('');
  const [threadPosts, setThreadPosts] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [posting, setPosting] = useState(false);
  const { toast } = useToast();

  const generateThread = async () => {
    if (!idea.trim()) {
      toast({ title: 'Please enter an idea', variant: 'destructive' });
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-thread', {
        body: { idea },
      });

      if (error) throw error;

      if (data?.thread && Array.isArray(data.thread)) {
        setThreadPosts(data.thread);
        toast({ title: 'Thread generated!' });
      }
    } catch (error: any) {
      console.error('Thread generation error:', error);
      toast({ title: 'Failed to generate thread', description: error.message, variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  const updatePost = (index: number, content: string) => {
    setThreadPosts((prev) => prev.map((p, i) => (i === index ? content : p)));
  };

  const removePost = (index: number) => {
    setThreadPosts((prev) => prev.filter((_, i) => i !== index));
  };

  const addPost = () => {
    setThreadPosts((prev) => [...prev, '']);
  };

  const handlePost = async () => {
    const validPosts = threadPosts.filter((p) => p.trim());
    if (validPosts.length === 0) {
      toast({ title: 'Add at least one post', variant: 'destructive' });
      return;
    }

    setPosting(true);
    const success = await onPostThread(validPosts);
    if (success) {
      setIdea('');
      setThreadPosts([]);
      setOpen(false);
    }
    setPosting(false);
  };

  const handleClose = () => {
    setOpen(false);
    setIdea('');
    setThreadPosts([]);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : handleClose())}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" disabled={disabled} className="gap-2">
          <Sparkles className="w-4 h-4" />
          Thread
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Thread Generator
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {threadPosts.length === 0 ? (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">Your idea</label>
                <Textarea
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="Enter your idea and I'll expand it into a thread..."
                  className="min-h-[100px] resize-none"
                />
              </div>
              <Button onClick={generateThread} disabled={generating || !idea.trim()} className="w-full gap-2">
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Thread
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-3">
                {threadPosts.map((post, index) => (
                  <div key={index} className="relative">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        {index + 1}/{threadPosts.length}
                      </span>
                      {threadPosts.length > 1 && (
                        <button
                          onClick={() => removePost(index)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <Textarea
                      value={post}
                      onChange={(e) => updatePost(index, e.target.value)}
                      className="min-h-[80px] resize-none text-sm"
                      maxLength={500}
                    />
                    <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                      {post.length}/500
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={addPost} className="gap-1">
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setThreadPosts([]);
                    setIdea('');
                  }}
                >
                  Start Over
                </Button>
              </div>

              <Button onClick={handlePost} disabled={posting} className="w-full gap-2">
                {posting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Post Thread ({threadPosts.filter((p) => p.trim()).length} posts)
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ThreadComposer;
