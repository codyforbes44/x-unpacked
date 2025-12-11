import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import EnhancedPost from '@/components/EnhancedPost';
import CommentsDialog from '@/components/CommentsDialog';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

type ReactionType = 'love' | 'funny' | 'insightful' | 'fire' | 'sad';

const PostPage = () => {
  const { postId } = useParams<{ postId: string }>();
  const { user } = useAuth();
  const { toggleReaction, toggleBookmark, toggleRepost } = usePosts();
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);

  const { data: post, isLoading, error, refetch } = useQuery({
    queryKey: ['post', postId, user?.id],
    queryFn: async () => {
      if (!postId) throw new Error('Post ID required');
      
      const { data: postData, error: postError } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single();
      
      if (postError) throw postError;

      const { data: profileData } = await supabase
        .from('profiles')
        .select('username, display_name, avatar_url, is_verified')
        .eq('user_id', postData.user_id)
        .maybeSingle();

      const { data: reactionsData } = await supabase
        .from('reactions')
        .select('reaction_type, user_id')
        .eq('post_id', postId);

      const reactionTypes: ReactionType[] = ['love', 'funny', 'insightful', 'fire', 'sad'];
      const reactions = reactionTypes.map((type) => {
        const typeReactions = reactionsData?.filter((r) => r.reaction_type === type) || [];
        return {
          reaction_type: type,
          count: typeReactions.length,
          user_reacted: user ? typeReactions.some((r) => r.user_id === user.id) : false,
        };
      });

      const { count: commentsCount } = await supabase
        .from('comments')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId);

      const { count: repostsCount } = await supabase
        .from('reposts')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId);

      let reposted = false;
      let bookmarked = false;
      if (user) {
        const { data: repostData } = await supabase
          .from('reposts')
          .select('id')
          .eq('post_id', postId)
          .eq('user_id', user.id)
          .maybeSingle();
        reposted = !!repostData;

        const { data: bookmarkData } = await supabase
          .from('bookmarks')
          .select('id')
          .eq('post_id', postId)
          .eq('user_id', user.id)
          .maybeSingle();
        bookmarked = !!bookmarkData;
      }

      return {
        id: postData.id,
        content: postData.content,
        image_url: postData.image_url,
        created_at: postData.created_at,
        updated_at: postData.updated_at,
        user_id: postData.user_id,
        profile: profileData,
        reactions,
        comments_count: commentsCount || 0,
        bookmarked,
        reposted,
        reposts_count: repostsCount || 0,
        is_verified: profileData?.is_verified || false,
      };
    },
    enabled: !!postId,
  });

  const truncateContent = (content: string, maxLength = 160) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + '...';
  };

  const handleReact = async (postId: string, reactionType: ReactionType) => {
    await toggleReaction(postId, reactionType);
    refetch();
  };

  const handleBookmark = async (postId: string) => {
    await toggleBookmark(postId);
    refetch();
  };

  const handleRepost = async (postId: string) => {
    const success = await toggleRepost(postId);
    if (success) refetch();
    return success;
  };

  if (isLoading) {
    return (
      <ResponsiveLayout title="Post">
        <div className="flex justify-center items-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

  if (error || !post) {
    return (
      <>
        <SEOHead 
          title="Post Not Found"
          description="This post may have been deleted or doesn't exist."
          noindex
        />
        <ResponsiveLayout title="Post">
          <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
            <h1 className="text-2xl font-bold mb-2">Post not found</h1>
            <p className="text-muted-foreground mb-4">This post may have been deleted or doesn't exist.</p>
            <Button asChild>
              <Link to="/">Go to Home</Link>
            </Button>
          </div>
        </ResponsiveLayout>
      </>
    );
  }

  const authorName = post.profile?.display_name || post.profile?.username || 'Someone';
  const seoDescription = `${authorName} on Holly: "${truncateContent(post.content)}"`;

  return (
    <>
      <SEOHead 
        title={`${authorName}: "${truncateContent(post.content, 50)}"`}
        description={seoDescription}
        type="article"
        author={authorName}
        publishedTime={post.created_at}
        url={`https://holly.social/post/${post.id}`}
        image={post.image_url || '/og-image.png'}
      />
      <ResponsiveLayout title="Post">
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <h1 className="text-xl font-bold">Post</h1>
          </div>
        </div>

        <EnhancedPost 
          post={post}
          onReact={handleReact}
          onBookmark={handleBookmark}
          onCommentClick={setCommentsPostId}
          onRepost={handleRepost}
        />

        <CommentsDialog
          open={!!commentsPostId}
          postId={commentsPostId}
          onClose={() => setCommentsPostId(null)}
        />
      </ResponsiveLayout>
    </>
  );
};

export default PostPage;
