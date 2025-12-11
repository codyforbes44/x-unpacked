import { useState } from 'react';
import EnhancedComposePost from './EnhancedComposePost';
import EnhancedPost from './EnhancedPost';
import CommentsDialog from './CommentsDialog';
import { usePosts } from '@/hooks/usePosts';
import { Loader2 } from 'lucide-react';

const EnhancedFeed = () => {
  const { posts, loading, createPost, toggleReaction, toggleBookmark } = usePosts();
  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  return (
    <main className="min-h-screen border-x border-border">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <h1 className="px-4 py-3 text-xl font-bold">Home</h1>

        {/* Tabs */}
        <div className="flex">
          <button
            onClick={() => setActiveTab('for-you')}
            className={`flex-1 py-4 font-medium hover:bg-muted/50 transition-colors relative ${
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
            className={`flex-1 py-4 font-medium hover:bg-muted/50 transition-colors relative ${
              activeTab === 'following' ? 'text-foreground' : 'text-muted-foreground'
            }`}
          >
            Following
            {activeTab === 'following' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
        </div>
      </header>

      {/* Compose */}
      <EnhancedComposePost onPost={createPost} />

      {/* Posts */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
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
    </main>
  );
};

export default EnhancedFeed;
