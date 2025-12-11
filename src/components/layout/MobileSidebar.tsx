import { Home, Search, Bell, Mail, Bookmark, User, Settings, LogOut, LogIn, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const navItems = [
  { icon: Home, label: 'Home', href: '/' },
  { icon: Search, label: 'Explore', href: '/explore' },
  { icon: Bell, label: 'Notifications', href: '/notifications' },
  { icon: Mail, label: 'Messages', href: '/messages' },
  { icon: Bookmark, label: 'Bookmarks', href: '/bookmarks' },
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

const MobileSidebar = ({ open, onOpenChange }: MobileSidebarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    onOpenChange(false);
    navigate('/');
  };

  const handleNavClick = (href: string) => {
    navigate(href);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[280px] p-0 bg-background">
        <SheetHeader className="p-4 pb-2">
          <SheetTitle className="text-left">Account info</SheetTitle>
        </SheetHeader>

        {/* User Info */}
        {user ? (
          <div className="px-4 pb-4">
            <Avatar className="w-12 h-12 mb-2">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/20 text-primary">
                {user.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <p className="font-bold text-foreground">You</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            
            <div className="flex gap-4 mt-3 text-sm">
              <span><strong>0</strong> <span className="text-muted-foreground">Following</span></span>
              <span><strong>0</strong> <span className="text-muted-foreground">Followers</span></span>
            </div>
          </div>
        ) : (
          <div className="px-4 pb-4">
            <Button onClick={() => handleNavClick('/auth')} className="w-full">
              <LogIn className="w-4 h-4 mr-2" />
              Sign In
            </Button>
          </div>
        )}

        <Separator />

        {/* Navigation */}
        <nav className="py-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNavClick(item.href)}
              className="flex items-center gap-4 w-full px-6 py-3 text-foreground hover:bg-muted/50 transition-colors active:bg-muted"
            >
              <item.icon className="w-6 h-6" />
              <span className="text-lg font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {user && (
          <>
            <Separator />
            <div className="p-4">
              <button
                onClick={handleSignOut}
                className="flex items-center gap-4 w-full px-2 py-3 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              >
                <LogOut className="w-6 h-6" />
                <span className="text-lg font-medium">Sign out</span>
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default MobileSidebar;
