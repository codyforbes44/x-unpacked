import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useIsMobile } from '@/hooks/use-mobile';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import EnhancedPost from '@/components/EnhancedPost';
import EditProfileModal from '@/components/EditProfileModal';
import FollowButton from '@/components/FollowButton';
import FollowersModal from '@/components/FollowersModal';
import { User, Calendar, Loader2, ArrowLeft, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePosts } from '@/hooks/usePosts';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const Profile = () => {
  const { userId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const targetUserId = userId || user?.id;
  const { profile, posts, replies, likedPosts, loading, updateProfile, uploadAvatar, uploadCover, refetch } = useProfile(targetUserId);
  const { toggleReaction, toggleBookmark } = usePosts();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const [followersModalOpen, setFollowersModalOpen] = useState(false);
  const [followersModalType, setFollowersModalType] = useState<'followers' | 'following'>('followers');
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  // Show empty state if no userId provided and user not logged in
  if (!authLoading && !user && !userId) {
    return (
      <>
        <SEOHead 
          title="Profile - Holly"
          description="View profiles on Holly. Join to connect with others."
          noindex
        />
        <ResponsiveLayout showBackButton title="Profile" showRightSidebar={false}>
          <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
            <User className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">View your profile</h2>
            <p className="text-muted-foreground mb-4">Sign in to see your profile and posts.</p>
            <Button onClick={() => navigate('/auth')} className="rounded-full">
              Sign in
            </Button>
          </div>
        </ResponsiveLayout>
      </>
    );
  }

  if (authLoading || loading) {
    return (
      <ResponsiveLayout showBackButton showRightSidebar={false}>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

  if (!profile) {
    return (
      <ResponsiveLayout showBackButton title="Profile" showRightSidebar={false}>
        <div className="p-6 text-center">
          <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold">Profile not found</h2>
          <p className="text-muted-foreground">This account doesn't exist</p>
        </div>
      </ResponsiveLayout>
    );
  }

  const handleFollowChange = () => {
    refetch();
  };

  const ProfileContent = () => (
    <>
      {/* Desktop Header */}
      {!isMobile && (
        <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{profile.display_name || profile.username}</h1>
            <p className="text-sm text-muted-foreground">{profile.posts_count} posts</p>
          </div>
        </div>
      )}
      
      {/* Banner / Cover Photo */}
      <div className="relative h-24 sm:h-32 bg-gradient-to-r from-primary/30 to-primary/10">
        {profile.cover_url && (
          <img 
            src={profile.cover_url} 
            alt="Cover" 
            className="w-full h-full object-cover"
          />
        )}
        {profile.is_own_profile && (
          <button
            onClick={() => setEditModalOpen(true)}
            className="absolute bottom-2 right-2 p-2 rounded-full bg-background/80 hover:bg-background transition-colors"
            aria-label="Change cover photo"
          >
            <Camera className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Profile Info */}
      <div className="px-4 pb-4">
        <div className="flex justify-between items-start -mt-10 sm:-mt-12">
          <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-4 border-background">
            <AvatarImage src={profile.avatar_url || ''} />
            <AvatarFallback className="bg-primary/20">
              <User className="w-10 h-10 sm:w-12 sm:h-12 text-primary" />
            </AvatarFallback>
          </Avatar>
          
          {profile.is_own_profile ? (
            <Button 
              variant="outline" 
              className="mt-12 sm:mt-14 rounded-full text-sm"
              onClick={() => setEditModalOpen(true)}
            >
              Edit profile
            </Button>
          ) : (
            <div className="mt-12 sm:mt-14">
              <FollowButton 
                userId={profile.user_id}
                isFollowing={profile.is_following}
                onFollowChange={handleFollowChange}
                className="rounded-full"
              />
            </div>
          )}
        </div>
        
        <div className="mt-3 sm:mt-4">
          <h2 className="text-lg sm:text-xl font-bold">{profile.display_name || profile.username}</h2>
          <p className="text-muted-foreground text-sm">@{profile.username}</p>
          
          {profile.bio && (
            <p className="mt-2 sm:mt-3 text-foreground whitespace-pre-wrap text-sm sm:text-base">{profile.bio}</p>
          )}
          
          <div className="flex items-center gap-2 mt-2 sm:mt-3 text-muted-foreground text-xs sm:text-sm">
            <Calendar className="w-4 h-4" />
            <span>Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
          </div>
          
          <div className="flex gap-4 mt-2 sm:mt-3 text-sm">
            <button 
              className="hover:underline active:opacity-70"
              onClick={() => {
                setFollowersModalType('following');
                setFollowersModalOpen(true);
              }}
            >
              <strong className="text-foreground">{profile.following_count}</strong>{' '}
              <span className="text-muted-foreground">Following</span>
            </button>
            <button 
              className="hover:underline active:opacity-70"
              onClick={() => {
                setFollowersModalType('followers');
                setFollowersModalOpen(true);
              }}
            >
              <strong className="text-foreground">{profile.followers_count}</strong>{' '}
              <span className="text-muted-foreground">Followers</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Tabs - Horizontal scroll on mobile */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <ScrollArea className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent h-auto p-0 min-w-max">
            <TabsTrigger 
              value="posts" 
              className="flex-1 min-w-[80px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 sm:py-4 text-sm"
            >
              Posts
            </TabsTrigger>
            <TabsTrigger 
              value="replies" 
              className="flex-1 min-w-[80px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 sm:py-4 text-sm"
            >
              Replies
            </TabsTrigger>
            <TabsTrigger 
              value="likes" 
              className="flex-1 min-w-[80px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 sm:py-4 text-sm"
            >
              Likes
            </TabsTrigger>
          </TabsList>
          <ScrollBar orientation="horizontal" className="invisible" />
        </ScrollArea>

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
          {replies.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <p>No replies yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {replies.map((reply) => (
                <div key={reply.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="text-xs text-muted-foreground mb-2">
                    Replying to{' '}
                    <button 
                      onClick={() => navigate(`/profile/${reply.post.profile.username}`)}
                      className="text-primary hover:underline"
                    >
                      @{reply.post.profile.username}
                    </button>
                  </div>
                  <p className="text-sm mb-3">{reply.content}</p>
                  <button 
                    onClick={() => navigate(`/post/${reply.post_id}`)}
                    className="w-full text-left p-3 border border-border rounded-xl hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Avatar className="w-5 h-5">
                        <AvatarImage src={reply.post.profile.avatar_url || ''} />
                        <AvatarFallback className="bg-primary/20 text-[10px]">
                          {reply.post.profile.username?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium">{reply.post.profile.display_name || reply.post.profile.username}</span>
                      <span className="text-xs text-muted-foreground">@{reply.post.profile.username}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{reply.post.content}</p>
                  </button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="likes" className="mt-0">
          {likedPosts.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <p>No likes yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {likedPosts.map((post) => (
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
      </Tabs>
    </>
  );

  return (
    <>
      <SEOHead 
        title={`${profile.display_name || profile.username} (@${profile.username}) - Holly`}
        description={profile.bio || `Check out ${profile.display_name || profile.username}'s profile on Holly.`}
        type="profile"
        url={`https://holly.social/profile/${profile.username}`}
        image={profile.avatar_url || '/og-image.png'}
      />
      <ResponsiveLayout 
        title={profile.display_name || profile.username}
        showBackButton 
        showRightSidebar={false}
      >
        <ProfileContent />
      </ResponsiveLayout>

      {profile.is_own_profile && (
        <EditProfileModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          profile={profile}
          onSave={updateProfile}
          onUploadAvatar={uploadAvatar}
          onUploadCover={uploadCover}
        />
      )}

      <FollowersModal
        open={followersModalOpen}
        onOpenChange={setFollowersModalOpen}
        userId={profile.user_id}
        type={followersModalType}
        username={profile.username}
      />
    </>
  );
};

export default Profile;
