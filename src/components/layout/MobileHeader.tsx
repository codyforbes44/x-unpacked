import { Menu, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface MobileHeaderProps {
  title?: string;
  showBackButton?: boolean;
  showMenuButton?: boolean;
  onMenuClick?: () => void;
  rightAction?: React.ReactNode;
}

const MobileHeader = ({ 
  title, 
  showBackButton, 
  showMenuButton = true, 
  onMenuClick,
  rightAction 
}: MobileHeaderProps) => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const getInitial = () => {
    if (profile?.display_name) return profile.display_name[0].toUpperCase();
    if (profile?.username) return profile.username[0].toUpperCase();
    if (user?.email) return user.email[0].toUpperCase();
    return 'U';
  };

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border md:hidden">
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-3">
          {showBackButton ? (
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 rounded-full"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          ) : showMenuButton ? (
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 rounded-full"
              onClick={onMenuClick}
            >
              {user ? (
                <Avatar className="w-8 h-8">
                  <AvatarImage src={profile?.avatar_url || ''} />
                  <AvatarFallback className="bg-primary/20 text-primary text-sm">
                    {getInitial()}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          ) : null}
          
          {title ? (
            <h1 className="text-xl font-bold">{title}</h1>
          ) : (
            <Link to="/" className="text-2xl font-bold text-primary">
              H
            </Link>
          )}
        </div>

        {rightAction || (
          <div className="w-10" /> // Spacer for alignment
        )}
      </div>
    </header>
  );
};

export default MobileHeader;
