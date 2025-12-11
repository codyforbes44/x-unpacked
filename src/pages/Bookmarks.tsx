import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import { useBookmarks, BookmarkedPost } from '@/hooks/useBookmarks';
import { usePosts, PostWithDetails } from '@/hooks/usePosts';
import EnhancedPost from '@/components/EnhancedPost';
import { Bookmark, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Convert BookmarkedPost to PostWithDetails format
const convertToPostWithDetails = (bookmark: BookmarkedPost, userId: string | undefined): PostWithDetails => ({
  id: bookmark.id,
  content: bookmark.content,
  image_url: bookmark.image_url,
  created_at: bookmark.created_at,
  user_id: bookmark.user_id,
  profile: bookmark.profile,
  reactions: bookmark.reactions.map(r => ({
    reaction_type: r.reaction_type as 'love' | 'funny' | 'insightful' | 'fire' | 'sad',
    count: 1,
    user_reacted: r.user_id === userId
  })),
  comments_count: bookmark.comments_count,
  bookmarked: true,
  reposted: false,
  reposts_count: 0
});

const Bookmarks = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { bookmarks, loading: bookmarksLoading, refetch } = useBookmarks();
  const { toggleReaction, toggleBookmark } = usePosts();

  const handleBookmark = async (postId: string) => {
    await toggleBookmark(postId);
    refetch();
  };

  // Show sign-in prompt for visitors
  if (!authLoading && !user) {
    return (
      <>
        <SEOHead 
          title="Bookmarks - Holly"
          description="Save your favorite posts on Holly."
          noindex
        />
        <ResponsiveLayout title="Bookmarks">
          <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
            <Bookmark className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">Save posts for later</h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xs mb-4">
              Sign in to bookmark posts and easily find them again.
            </p>
            <Button onClick={() => navigate('/auth')} className="rounded-full">
              Sign in
            </Button>
          </div>
        </ResponsiveLayout>
      </>
    );
  }

  if (authLoading || bookmarksLoading) {
    return (
      <ResponsiveLayout title="Bookmarks">
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

  const posts = bookmarks.map(b => convertToPostWithDetails(b, user?.id));

  return (
    <ResponsiveLayout title="Bookmarks">
      {/* Desktop Header */}
      <div className="hidden md:block sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
        <h1 className="text-xl font-bold">Bookmarks</h1>
        <p className="text-sm text-muted-foreground">@{user?.email?.split('@')[0]}</p>
      </div>

      {posts.length === 0 ? (
        <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
          <Bookmark className="w-12 h-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">Save posts for later</h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xs">
            Bookmark posts to easily find them again in the future.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {posts.map((post) => (
            <EnhancedPost
              key={post.id}
              post={post}
              onReact={(postId, type) => toggleReaction(postId, type)}
              onBookmark={handleBookmark}
              onCommentClick={() => {}}
            />
          ))}
        </div>
      )}
    </ResponsiveLayout>
  );
};

export default Bookmarks;
