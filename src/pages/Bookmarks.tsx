import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import { useBookmarks } from '@/hooks/useBookmarks';
import EnhancedPost from '@/components/EnhancedPost';
import { usePosts } from '@/hooks/usePosts';
import { Bookmark, Loader2 } from 'lucide-react';

const Bookmarks = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { posts, loading: bookmarksLoading, refetch } = useBookmarks();
  const { toggleReaction, toggleBookmark } = usePosts();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const handleBookmark = async (postId: string) => {
    await toggleBookmark(postId);
    refetch();
  };

  if (authLoading || bookmarksLoading) {
    return (
      <ResponsiveLayout title="Bookmarks">
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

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
