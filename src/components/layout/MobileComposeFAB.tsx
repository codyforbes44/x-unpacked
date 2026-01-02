import { useState, useRef } from 'react';
import { Feather, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { useNavigate } from 'react-router-dom';
import BaseCompose, { BaseComposeRef } from '@/components/BaseCompose';

const MobileComposeFAB = () => {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { createPost } = usePosts();
  const navigate = useNavigate();
  const composeRef = useRef<BaseComposeRef>(null);

  const handleOpen = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setOpen(true);
  };

  const handlePost = async (content: string, imageUrl?: string) => {
    const success = await createPost(content, imageUrl);
    if (success) {
      setOpen(false);
    }
    return success;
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
          </DrawerHeader>

          <div className="flex-1 p-4 overflow-auto">
            <BaseCompose
              ref={composeRef}
              onPost={handlePost}
              maxChars={500}
              placeholder="What's happening?"
              autoFocus
              textSize="lg"
              minHeight="150px"
            />
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default MobileComposeFAB;
