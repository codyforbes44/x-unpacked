import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useModerations } from '@/hooks/useModerations';
import { VolumeX, Ban, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MutedBlockedSettings = () => {
  const { mutedUsers, blockedUsers, loading, unmuteUser, unblockUser } = useModerations();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleUnmute = async (userId: string) => {
    setLoadingId(userId);
    await unmuteUser(userId);
    setLoadingId(null);
  };

  const handleUnblock = async (userId: string) => {
    setLoadingId(userId);
    await unblockUser(userId);
    setLoadingId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="muted" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="muted" className="flex-1">
          <VolumeX className="w-4 h-4 mr-2" />
          Muted ({mutedUsers.length})
        </TabsTrigger>
        <TabsTrigger value="blocked" className="flex-1">
          <Ban className="w-4 h-4 mr-2" />
          Blocked ({blockedUsers.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="muted" className="mt-4">
        {mutedUsers.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            You haven't muted anyone
          </p>
        ) : (
          <div className="space-y-2">
            {mutedUsers.map((muted) => (
              <div key={muted.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50">
                <Link 
                  to={`/profile/${muted.profile?.username}`}
                  className="flex items-center gap-3"
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={muted.profile?.avatar_url} />
                    <AvatarFallback>
                      {muted.profile?.display_name?.[0] || muted.profile?.username?.[0] || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{muted.profile?.display_name}</p>
                    <p className="text-xs text-muted-foreground">@{muted.profile?.username}</p>
                  </div>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUnmute(muted.muted_user_id)}
                  disabled={loadingId === muted.muted_user_id}
                >
                  {loadingId === muted.muted_user_id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Unmute'
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="blocked" className="mt-4">
        {blockedUsers.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            You haven't blocked anyone
          </p>
        ) : (
          <div className="space-y-2">
            {blockedUsers.map((blocked) => (
              <div key={blocked.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={blocked.profile?.avatar_url} />
                    <AvatarFallback>
                      {blocked.profile?.display_name?.[0] || blocked.profile?.username?.[0] || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{blocked.profile?.display_name}</p>
                    <p className="text-xs text-muted-foreground">@{blocked.profile?.username}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUnblock(blocked.blocked_user_id)}
                  disabled={loadingId === blocked.blocked_user_id}
                >
                  {loadingId === blocked.blocked_user_id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Unblock'
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
};
