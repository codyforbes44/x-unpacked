import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import EnhancedPost from '@/components/EnhancedPost';
import EditProfileModal from '@/components/EditProfileModal';
import FollowButton from '@/components/FollowButton';
import { User, Calendar, MapPin, Link as LinkIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePosts } from '@/hooks/usePosts';

const Profile = () => {
  const { userId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const targetUserId = userId || user?.id;
  const { profile, posts, loading, updateProfile, uploadAvatar, refetch } = useProfile(targetUserId);
  const { toggleReaction, toggleBookmark } = usePosts();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user && !userId) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate, userId]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto flex">
          <EnhancedSidebar />
          <main className="flex-1 border-x border-border min-h-screen max-w-2xl">
            <div className="p-6 text-center">
              <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-bold">Profile not found</h2>
              <p className="text-muted-foreground">This account doesn't exist</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const handleFollowChange = () => {
    refetch();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto flex">
        <EnhancedSidebar />
        
        <main className="flex-1 border-x border-border min-h-screen max-w-2xl">
          {/* Header */}
          <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
            <h1 className="text-xl font-bold">{profile.display_name || profile.username}</h1>
            <p className="text-sm text-muted-foreground">{profile.posts_count} posts</p>
          </div>
          
          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-primary/30 to-primary/10" />
          
          {/* Profile Info */}
          <div className="px-4 pb-4">
            <div className="flex justify-between items-start -mt-12">
              <Avatar className="w-24 h-24 border-4 border-background">
                <AvatarImage src={profile.avatar_url || ''} />
                <AvatarFallback className="bg-primary/20">
                  <User className="w-12 h-12 text-primary" />
                </AvatarFallback>
              </Avatar>
              
              {profile.is_own_profile ? (
                <Button 
                  variant="outline" 
                  className="mt-14 rounded-full"
                  onClick={() => setEditModalOpen(true)}
                >
                  Edit profile
                </Button>
              ) : (
                <div className="mt-14">
                  <FollowButton 
                    userId={profile.user_id}
                    isFollowing={profile.is_following}
                    onFollowChange={handleFollowChange}
                    className="rounded-full"
                  />
                </div>
              )}
            </div>
            
            <div className="mt-4">
              <h2 className="text-xl font-bold">{profile.display_name || profile.username}</h2>
              <p className="text-muted-foreground">@{profile.username}</p>
              
              {profile.bio && (
                <p className="mt-3 text-foreground whitespace-pre-wrap">{profile.bio}</p>
              )}
              
              <div className="flex items-center gap-4 mt-3 text-muted-foreground text-sm flex-wrap">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
              </div>
              
              <div className="flex gap-4 mt-3 text-sm">
                <button className="hover:underline">
                  <strong className="text-foreground">{profile.following_count}</strong>{' '}
                  <span className="text-muted-foreground">Following</span>
                </button>
                <button className="hover:underline">
                  <strong className="text-foreground">{profile.followers_count}</strong>{' '}
                  <span className="text-muted-foreground">Followers</span>
                </button>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent h-auto p-0">
              <TabsTrigger 
                value="posts" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-4"
              >
                Posts
              </TabsTrigger>
              <TabsTrigger 
                value="replies" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-4"
              >
                Replies
              </TabsTrigger>
              <TabsTrigger 
                value="likes" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-4"
              >
                Likes
              </TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="mt-0">
              {posts.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <p>No posts yet</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {posts.map((post) => (
                    <EnhancedPost
                      key={post.id}
                      post={post}
                      onReact={(postId, type) => toggleReaction(postId, type)}
                      onBookmark={(postId) => toggleBookmark(postId)}
                      onCommentClick={() => {}}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="replies" className="mt-0">
              <div className="p-6 text-center text-muted-foreground">
                <p>No replies yet</p>
              </div>
            </TabsContent>

            <TabsContent value="likes" className="mt-0">
              <div className="p-6 text-center text-muted-foreground">
                <p>No likes yet</p>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {profile.is_own_profile && (
        <EditProfileModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          profile={profile}
          onSave={updateProfile}
          onUploadAvatar={uploadAvatar}
        />
      )}
    </div>
  );
};

export default Profile;
