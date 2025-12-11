import { useIsMobile } from '@/hooks/use-mobile';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';

interface AuthPromptModalProps {
  open: boolean;
  onClose: () => void;
  action?: string;
}

const AuthPromptModal = ({ open, onClose, action = 'do that' }: AuthPromptModalProps) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleSignIn = () => {
    onClose();
    navigate('/auth');
  };

  const handleSignUp = () => {
    onClose();
    navigate('/auth?mode=signup');
  };

  const Content = () => (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
        <LogIn className="w-8 h-8 text-primary" />
      </div>
      <p className="text-center text-muted-foreground">
        Join Holly to {action} and connect with others.
      </p>
      <div className="flex flex-col w-full gap-2">
        <Button onClick={handleSignUp} className="w-full h-11">
          <UserPlus className="w-4 h-4 mr-2" />
          Create account
        </Button>
        <Button onClick={handleSignIn} variant="outline" className="w-full h-11">
          <LogIn className="w-4 h-4 mr-2" />
          Sign in
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
        <DrawerContent className="px-4 pb-8">
          <DrawerHeader className="text-center">
            <DrawerTitle>Join Holly</DrawerTitle>
            <DrawerDescription className="sr-only">Sign in or create an account</DrawerDescription>
          </DrawerHeader>
          <Content />
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader className="text-center">
          <DialogTitle>Join Holly</DialogTitle>
          <DialogDescription className="sr-only">Sign in or create an account</DialogDescription>
        </DialogHeader>
        <Content />
      </DialogContent>
    </Dialog>
  );
};

export default AuthPromptModal;
