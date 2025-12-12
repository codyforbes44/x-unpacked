import { useState } from 'react';
import { Feather, X, Smile, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ImageUploadButton from '@/components/ImageUploadButton';
import AIComposeAssistant from '@/components/AIComposeAssistant';
import { useNavigate } from 'react-router-dom';

const MAX_CHARS = 500;

const MobileComposeFAB = () => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, profile } = useAuth();
  const { createPost } = usePosts();
  const navigate = useNavigate();

  const charsRemaining = MAX_CHARS - content.length;
  const isOverLimit = charsRemaining < 0;
  const isEmpty = content.trim().length === 0 && !imageUrl;

  const getInitial = () => {
    if (profile?.display_name) return profile.display_name[0].toUpperCase();
    if (profile?.username) return profile.username[0].toUpperCase();
    if (user?.email) return user.email[0].toUpperCase();
    return 'U';
  };

  const handleOpen = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setOpen(true);
  };

  const handlePost = async () => {
    if (isEmpty || isOverLimit || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await createPost(content, imageUrl || undefined);
      setContent('');
      setImageUrl(null);
      setOpen(false);
    } catch (error) {
      console.error('Failed to create post:', error);
    }
    setIsSubmitting(false);
  };

  return (
    <>
      {/* FAB Button */}
      <button
        onClick={handleOpen}
        className="fixed bottom-20 right-4 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all md:hidden"
        aria-label="Compose post"
      >
        <Feather className="w-6 h-6" />
      </button>

      {/* Compose Drawer */}
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="h-[85vh]">
          <DrawerHeader className="flex items-center justify-between border-b border-border px-4 py-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              className="rounded-full"
            >
              <X className="w-5 h-5" />
            </Button>
            <DrawerTitle className="sr-only">Compose post</DrawerTitle>
            <Button
              onClick={handlePost}
              disabled={isEmpty || isOverLimit || isSubmitting}
              className="rounded-full px-5 font-bold"
              size="sm"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Post'}
            </Button>
          </DrawerHeader>

          <div className="flex-1 p-4 overflow-auto">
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
                  placeholder="What's happening?"
                  className="w-full bg-transparent text-lg placeholder:text-muted-foreground resize-none outline-none min-h-[150px]"
                  autoFocus
                />

                {/* Image preview */}
                {imageUrl && (
                  <div className="relative mt-3 rounded-xl overflow-hidden border border-border">
                    <img src={imageUrl} alt="Selected" className="w-full max-h-48 object-cover" />
                    <button
                      onClick={() => setImageUrl(null)}
                      className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-background rounded-full transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom toolbar */}
          <div className="border-t border-border p-4 flex items-center justify-between">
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
            </div>

            {content.length > 0 && (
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
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default MobileComposeFAB;
