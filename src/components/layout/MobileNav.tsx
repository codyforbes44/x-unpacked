import { Home, Search, Bell, Mail, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: Home, href: '/', label: 'Home' },
  { icon: Search, href: '/explore', label: 'Explore' },
  { icon: Bell, href: '/notifications', label: 'Notifications' },
  { icon: Mail, href: '/messages', label: 'Messages' },
  { icon: User, href: '/profile', label: 'Profile' },
];

const MobileNav = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border md:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-14">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href || 
            (item.href !== '/' && location.pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center justify-center w-12 h-12 rounded-full transition-colors active:scale-95",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
              aria-label={item.label}
            >
              <item.icon className={cn("w-6 h-6", isActive && "fill-primary/20")} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
