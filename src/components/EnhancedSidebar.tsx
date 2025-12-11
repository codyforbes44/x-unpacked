import { Home, Search, Bell, Mail, Bookmark, User, Settings, LogOut, LogIn, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const EnhancedSidebar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Search, label: 'Explore', href: '/explore' },
    { icon: Bell, label: 'Notifications', href: '/notifications' },
    { icon: Mail, label: 'Messages', href: '/messages' },
    { icon: Bookmark, label: 'Bookmarks', href: '/bookmarks' },
    { icon: Calendar, label: 'Scheduled', href: '/scheduled' },
    { icon: User, label: 'Profile', href: '/profile' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <aside className="sticky top-0 h-screen flex flex-col justify-between py-4 pr-4">
      <div>
        {/* Logo */}
        <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-full hover:bg-primary/10 transition-colors mb-4">
          <span className="text-2xl font-bold text-primary">H</span>
        </Link>

        {/* Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="flex items-center gap-4 px-4 py-3 rounded-full hover:bg-muted transition-colors text-foreground"
            >
              <item.icon className="w-6 h-6" />
              <span className="text-lg font-medium hidden xl:inline">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Post button */}
        <Button className="w-full mt-4 rounded-full py-6 text-lg font-bold hidden xl:flex">
          Post
        </Button>
        <Button className="w-12 h-12 rounded-full mt-4 xl:hidden p-0">
          <span className="text-xl">+</span>
        </Button>
      </div>

      {/* User section */}
      <div className="mt-auto">
        {user ? (
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full p-3 rounded-full hover:bg-muted transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="font-bold text-primary">Y</span>
            </div>
            <div className="hidden xl:block text-left flex-1">
              <p className="font-semibold text-foreground text-sm truncate">You</p>
              <p className="text-muted-foreground text-sm truncate">Sign out</p>
            </div>
            <LogOut className="w-5 h-5 text-muted-foreground hidden xl:block" />
          </button>
        ) : (
          <Link
            to="/auth"
            className="flex items-center gap-3 w-full p-3 rounded-full hover:bg-muted transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <LogIn className="w-5 h-5 text-primary" />
            </div>
            <span className="hidden xl:block font-semibold text-foreground">Sign In</span>
          </Link>
        )}
      </div>
    </aside>
  );
};

export default EnhancedSidebar;
