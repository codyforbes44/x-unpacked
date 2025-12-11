import { useState } from 'react';
import { MoreHorizontal, VolumeX, Volume2, Ban, UserX, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useModerations } from '@/hooks/useModerations';
import { useAuth } from '@/hooks/useAuth';

interface UserActionsMenuProps {
  userId: string;
  username: string;
}

export const UserActionsMenu = ({ userId, username }: UserActionsMenuProps) => {
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);
  const { user } = useAuth();
  const { 
    isUserMuted, 
    isUserBlocked, 
    muteUser, 
    unmuteUser, 
    blockUser, 
    unblockUser 
  } = useModerations();

  // Don't show menu for own profile
  if (!user || user.id === userId) return null;

  const isMuted = isUserMuted(userId);
  const isBlocked = isUserBlocked(userId);

  const handleMuteToggle = async () => {
    if (isMuted) {
      await unmuteUser(userId);
    } else {
      await muteUser(userId);
    }
  };

  const handleBlockConfirm = async () => {
    if (isBlocked) {
      await unblockUser(userId);
    } else {
      await blockUser(userId);
    }
    setShowBlockConfirm(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleMuteToggle}>
            {isMuted ? (
              <>
                <Volume2 className="w-4 h-4 mr-2" />
                Unmute @{username}
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 mr-2" />
                Mute @{username}
              </>
            )}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => setShowBlockConfirm(true)}>
            {isBlocked ? (
              <>
                <UserX className="w-4 h-4 mr-2" />
                Unblock @{username}
              </>
            ) : (
              <>
                <Ban className="w-4 h-4 mr-2 text-destructive" />
                <span className="text-destructive">Block @{username}</span>
              </>
            )}
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem>
            <Flag className="w-4 h-4 mr-2" />
            Report @{username}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showBlockConfirm} onOpenChange={setShowBlockConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isBlocked ? `Unblock @${username}?` : `Block @${username}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isBlocked 
                ? `They will be able to follow you and see your posts again.`
                : `They will not be able to follow you, see your posts, or message you. They won't be notified.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleBlockConfirm}
              className={!isBlocked ? "bg-destructive hover:bg-destructive/90" : ""}
            >
              {isBlocked ? 'Unblock' : 'Block'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
