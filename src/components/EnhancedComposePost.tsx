import { useState } from 'react';
import { Smile, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import AIComposeAssistant from '@/components/AIComposeAssistant';
import ImageUploadButton from '@/components/ImageUploadButton';
import ThreadComposer from '@/components/ThreadComposer';

interface EnhancedComposePostProps {
  onPost: (content: string, imageUrl?: string) => Promise<boolean>;
  onPostThread?: (posts: string[]) => Promise<boolean>;
}

const MAX_CHARS = 500;

const UserAvatar = () => {
  const { user, profile } = useAuth();
  
  if (profile?.avatar_url) {
    return <img src={profile.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />;
  }
  
  const initial = profile?.display_name?.charAt(0) || profile?.username?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'U';
  
  return (
    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
      <span className="text-lg font-bold text-primary">{initial}</span>
    </div>
  );
};

const EnhancedComposePost = ({ onPost, onPostThread }: EnhancedComposePostProps) => {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const charsRemaining = MAX_CHARS - content.length;
  const isOverLimit = charsRemaining < 0;
  const isEmpty = content.trim().length === 0 && !imageUrl;

  const handlePost = async () => {
    if (isEmpty || isOverLimit || isSubmitting) return;

    setIsSubmitting(true);
    const success = await onPost(content, imageUrl || undefined);
    if (success) {
      setContent('');
      setImageUrl(null);
    }
    setIsSubmitting(false);
  };

  const handlePostThread = async (posts: string[]) => {
    if (!onPostThread) return false;
    return onPostThread(posts);
  };

  if (!user) {
    return (
      <div className="border-b border-border p-4 text-center text-muted-foreground">
        <a href="/auth" className="text-primary hover:underline">Sign in</a> to share your thoughts
      </div>
    );
  }

  return (
    <div className="border-b border-border p-4">
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          <UserAvatar />
        </div>

        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening?"
            className="w-full bg-transparent text-xl placeholder:text-muted-foreground resize-none outline-none min-h-[80px]"
            rows={3}
          />

          {/* Image preview */}
          {imageUrl && (
            <div className="relative mt-3 rounded-xl overflow-hidden border border-border">
              <img src={imageUrl} alt="Selected" className="w-full max-h-64 object-cover" />
              <button
                onClick={() => setImageUrl(null)}
                className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-background rounded-full transition-colors"
              >
                ✕
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <div className="flex gap-1 items-center">
              <ImageUploadButton
                onImageSelect={setImageUrl}
                selectedImage={imageUrl}
                disabled={isSubmitting}
              />
              <button className="p-2 rounded-full hover:bg-primary/10 text-primary transition-colors">
                <Smile className="w-5 h-5" />
              </button>
              <AIComposeAssistant 
                content={content} 
                onApply={setContent}
                disabled={isSubmitting}
              />
              {onPostThread && (
                <ThreadComposer onPostThread={handlePostThread} disabled={isSubmitting} />
              )}
            </div>

            <div className="flex items-center gap-3">
              {content.length > 0 && (
                <div className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs ${
                      isOverLimit
                        ? 'border-destructive text-destructive'
                        : charsRemaining <= 20
                        ? 'border-yellow-500 text-yellow-500'
                        : 'border-muted-foreground text-muted-foreground'
                    }`}
                  >
                    {charsRemaining <= 20 && charsRemaining}
                  </div>
                  <div className="w-px h-6 bg-border" />
                </div>
              )}

              <Button
                onClick={handlePost}
                disabled={isEmpty || isOverLimit || isSubmitting}
                className="rounded-full px-5 font-bold"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Post'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedComposePost;
