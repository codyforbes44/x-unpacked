import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import FollowButton from './FollowButton';
import { useAuth } from '@/hooks/useAuth';

interface FollowersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  type: 'followers' | 'following';
  username: string;
}

interface UserItem {
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_following: boolean;
}

const FollowersModal = ({ open, onOpenChange, userId, type, username }: FollowersModalProps) => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open, userId, type]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      if (type === 'followers') {
        // Get users who follow this user
        const { data, error } = await supabase
          .from('follows')
          .select(`
            follower_id,
            profiles!follows_follower_id_fkey (
              user_id,
              username,
              display_name,
              avatar_url
            )
          `)
          .eq('following_id', userId);

        if (error) throw error;

        // Check which users the current user is following
        let followingSet = new Set<string>();
        if (currentUser) {
          const { data: followingData } = await supabase
            .from('follows')
            .select('following_id')
            .eq('follower_id', currentUser.id);
          followingSet = new Set((followingData || []).map(f => f.following_id));
        }

        const userList = (data || []).map(item => {
          const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles;
          return {
            user_id: profile?.user_id || item.follower_id,
            username: profile?.username || 'unknown',
            display_name: profile?.display_name,
            avatar_url: profile?.avatar_url,
            is_following: followingSet.has(profile?.user_id || item.follower_id)
          };
        });

        setUsers(userList);
      } else {
        // Get users this user is following
        const { data, error } = await supabase
          .from('follows')
          .select(`
            following_id,
            profiles!follows_following_id_fkey (
              user_id,
              username,
              display_name,
              avatar_url
            )
          `)
          .eq('follower_id', userId);

        if (error) throw error;

        // Check which users the current user is following
        let followingSet = new Set<string>();
        if (currentUser) {
          const { data: followingData } = await supabase
            .from('follows')
            .select('following_id')
            .eq('follower_id', currentUser.id);
          followingSet = new Set((followingData || []).map(f => f.following_id));
        }

        const userList = (data || []).map(item => {
          const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles;
          return {
            user_id: profile?.user_id || item.following_id,
            username: profile?.username || 'unknown',
            display_name: profile?.display_name,
            avatar_url: profile?.avatar_url,
            is_following: followingSet.has(profile?.user_id || item.following_id)
          };
        });

        setUsers(userList);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = (userIdToNavigate: string) => {
    onOpenChange(false);
    navigate(`/profile/${userIdToNavigate}`);
  };

  const handleFollowChange = () => {
    fetchUsers();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {type === 'followers' ? `Followers` : `Following`}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {type === 'followers' 
                ? `@${username} doesn't have any followers yet`
                : `@${username} isn't following anyone yet`
              }
            </div>
          ) : (
            <div className="space-y-1">
              {users.map((user) => (
                <div 
                  key={user.user_id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div 
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                    onClick={() => handleUserClick(user.user_id)}
                  >
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarImage src={user.avatar_url || ''} />
                      <AvatarFallback className="bg-primary/20">
                        <User className="w-5 h-5 text-primary" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {user.display_name || user.username}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        @{user.username}
                      </p>
                    </div>
                  </div>
                  
                  {currentUser && currentUser.id !== user.user_id && (
                    <FollowButton
                      userId={user.user_id}
                      isFollowing={user.is_following}
                      onFollowChange={handleFollowChange}
                      className="shrink-0 ml-2 h-8 text-xs px-3"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default FollowersModal;