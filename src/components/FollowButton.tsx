import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useFollow } from '@/hooks/useFollow';
import { useAuthPrompt } from '@/hooks/useAuthPrompt';
import { Loader2 } from 'lucide-react';

interface FollowButtonProps {
  userId: string;
  isFollowing: boolean;
  onFollowChange?: (isFollowing: boolean) => void;
  className?: string;
}

const FollowButton = ({ userId, isFollowing: initialIsFollowing, onFollowChange, className }: FollowButtonProps) => {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isHovering, setIsHovering] = useState(false);
  const { follow, unfollow, loading } = useFollow();
  const { requireAuth, AuthModal, isAuthenticated } = useAuthPrompt();

  const handleClick = requireAuth(async () => {
    if (isFollowing) {
      const { error } = await unfollow(userId);
      if (!error) {
        setIsFollowing(false);
        onFollowChange?.(false);
      }
    } else {
      const { error } = await follow(userId);
      if (!error) {
        setIsFollowing(true);
        onFollowChange?.(true);
      }
    }
  }, 'follow this user');

  if (loading) {
    return (
      <Button variant="outline" className={className} disabled>
        <Loader2 className="w-4 h-4 animate-spin" />
      </Button>
    );
  }

  if (isFollowing && isAuthenticated) {
    return (
      <>
        <Button
          variant={isHovering ? "destructive" : "outline"}
          className={className}
          onClick={handleClick}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {isHovering ? 'Unfollow' : 'Following'}
        </Button>
        <AuthModal />
      </>
    );
  }

  return (
    <>
      <Button onClick={handleClick} className={className}>
        Follow
      </Button>
      <AuthModal />
    </>
  );
};

export default FollowButton;
