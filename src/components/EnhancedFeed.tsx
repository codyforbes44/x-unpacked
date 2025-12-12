import { useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import EnhancedComposePost from './EnhancedComposePost';
import EnhancedPost from './EnhancedPost';
import CommentsDialog from './CommentsDialog';
import { StoriesBar } from './StoriesBar';
import { usePosts } from '@/hooks/usePosts';
import { useReposts } from '@/hooks/useReposts';
import { Loader2, ArrowUp } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const EnhancedFeed = () => {
  const { posts, loading, newPostsCount, showNewPosts, createPost, deletePost, toggleReaction, toggleBookmark, toggleRepost } = usePosts();
  const { quoteRepost } = useReposts();
  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const isMobile = useIsMobile();

  const handlePostThread = async (threadPosts: string[]) => {
    let success = true;
    for (const content of threadPosts) {
      const result = await createPost(content);
      if (!result) {
        success = false;
        break;
      }
    }
    return success;
  };

  const handleQuote = async (postId: string, content: string) => {
    return quoteRepost(postId, content);
  };

  return (
    <>
      {/* Stories Bar */}
      <StoriesBar />

      {/* Header - Hidden on mobile (uses MobileHeader instead) */}
      <header className={`sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border ${isMobile ? '' : ''}`}>
        {!isMobile && (
          <h1 className="px-4 py-3 text-xl font-bold">Home</h1>
        )}

        {/* Tabs */}
        <ScrollArea className="w-full">
          <div className="flex min-w-max">
            <button
              onClick={() => setActiveTab('for-you')}
              className={`flex-1 min-w-[120px] py-3 sm:py-4 font-medium hover:bg-muted/50 transition-colors relative ${
                activeTab === 'for-you' ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              For you
              {activeTab === 'for-you' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('following')}
              className={`flex-1 min-w-[120px] py-3 sm:py-4 font-medium hover:bg-muted/50 transition-colors relative ${
                activeTab === 'following' ? 'text-foreground' : 'text-muted-foreground'
              }`}
            >
              Following
              {activeTab === 'following' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
              )}
            </button>
          </div>
          <ScrollBar orientation="horizontal" className="invisible" />
        </ScrollArea>
      </header>

      {/* Compose - Hide on mobile, show FAB instead */}
      <div className={isMobile ? 'hidden' : ''}>
        <EnhancedComposePost onPost={createPost} onPostThread={handlePostThread} />
      </div>

      {/* New Posts Banner */}
      {newPostsCount > 0 && (
        <button
          onClick={() => {
            showNewPosts();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="sticky top-[105px] z-20 w-full py-3 bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-lg"
        >
          <ArrowUp className="w-4 h-4" />
          Show {newPostsCount} new {newPostsCount === 1 ? 'post' : 'posts'}
        </button>
      )}

      {/* Posts */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground px-4">
          <p className="text-lg">No posts yet</p>
          <p className="text-sm mt-1">Be the first to share something!</p>
        </div>
      ) : (
        <div>
          {posts.map((post) => (
            <EnhancedPost
              key={post.id}
              post={post}
              onReact={toggleReaction}
              onBookmark={toggleBookmark}
              onCommentClick={setSelectedPostId}
              onRepost={toggleRepost}
              onQuote={handleQuote}
              onDelete={deletePost}
            />
          ))}
        </div>
      )}

      {/* Comments Dialog */}
      <CommentsDialog
        postId={selectedPostId}
        open={!!selectedPostId}
        onClose={() => setSelectedPostId(null)}
      />
    </>
  );
};

export default EnhancedFeed;
