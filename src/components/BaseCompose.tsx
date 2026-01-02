import { forwardRef, useState, useImperativeHandle } from 'react';
import { Smile, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import AIComposeAssistant from '@/components/AIComposeAssistant';
import ImageUploadButton from '@/components/ImageUploadButton';
import ThreadComposer from '@/components/ThreadComposer';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface BaseComposeProps {
  onPost: (content: string, imageUrl?: string) => Promise<boolean>;
  onPostThread?: (posts: string[]) => Promise<boolean>;
  maxChars?: number;
  placeholder?: string;
  showThreadButton?: boolean;
  autoFocus?: boolean;
  minHeight?: string;
  textSize?: 'base' | 'lg' | 'xl';
}

export interface BaseComposeRef {
  reset: () => void;
  getContent: () => string;
  getImageUrl: () => string | null;
}

const BaseCompose = forwardRef<BaseComposeRef, BaseComposeProps>(({
  onPost,
  onPostThread,
  maxChars = 500,
  placeholder = "What's happening?",
  showThreadButton = false,
  autoFocus = false,
  minHeight = '80px',
  textSize = 'xl',
}, ref) => {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, profile } = useAuth();

  const charsRemaining = maxChars - content.length;
  const isOverLimit = charsRemaining < 0;
  const isEmpty = content.trim().length === 0 && !imageUrl;
  const progress = (content.length / maxChars) * 100;

  useImperativeHandle(ref, () => ({
    reset: () => {
      setContent('');
      setImageUrl(null);
    },
    getContent: () => content,
    getImageUrl: () => imageUrl,
  }));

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

  const getInitial = () => {
    if (profile?.display_name) return profile.display_name[0].toUpperCase();
    if (profile?.username) return profile.username[0].toUpperCase();
    if (user?.email) return user.email[0].toUpperCase();
    return 'U';
  };

  const textSizeClass = {
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  }[textSize];

  if (!user) {
    return (
      <div className="border-b border-border p-4 text-center text-muted-foreground">
        <a href="/auth" className="text-primary hover:underline">Sign in</a> to share your thoughts
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Avatar className="w-10 h-10 flex-shrink-0">
        <AvatarImage src={profile?.avatar_url || ''} />
        <AvatarFallback className="bg-primary/20 text-primary">
          {getInitial()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          className={`w-full bg-transparent ${textSizeClass} placeholder:text-muted-foreground resize-none outline-none`}
          style={{ minHeight }}
          autoFocus={autoFocus}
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
            {showThreadButton && onPostThread && (
              <ThreadComposer onPostThread={handlePostThread} disabled={isSubmitting} />
            )}
          </div>

          <div className="flex items-center gap-3">
            {content.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="relative h-5 w-5">
                  <svg className="h-5 w-5 -rotate-90">
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      fill="none"
                      stroke="hsl(var(--muted))"
                      strokeWidth="2"
                    />
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      fill="none"
                      stroke={isOverLimit ? "hsl(var(--destructive))" : charsRemaining <= 20 ? "hsl(var(--chart-4))" : "hsl(var(--primary))"}
                      strokeWidth="2"
                      strokeDasharray={`${Math.min(progress, 100) * 0.502} 50.2`}
                      className="transition-all"
                    />
                  </svg>
                </div>
                {charsRemaining <= 20 && (
                  <span className={`text-sm ${isOverLimit ? "text-destructive" : "text-muted-foreground"}`}>
                    {charsRemaining}
                  </span>
                )}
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
  );
});

BaseCompose.displayName = 'BaseCompose';

export default BaseCompose;
