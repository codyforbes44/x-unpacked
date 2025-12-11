import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import EnhancedPost from '@/components/EnhancedPost';
import CommentsDialog from '@/components/CommentsDialog';
import { ArrowLeft, Hash, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

type ReactionType = 'love' | 'funny' | 'insightful' | 'fire' | 'sad';

const HashtagPage = () => {
  const { tag } = useParams<{ tag: string }>();
  const { user } = useAuth();
  const { toggleReaction, toggleBookmark, toggleRepost } = usePosts();
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const decodedTag = tag ? decodeURIComponent(tag) : '';

  const { data: posts, isLoading, refetch } = useQuery({
    queryKey: ['hashtag-posts', decodedTag, user?.id],
    queryFn: async () => {
      if (!decodedTag) return [];
      
      const searchPattern = `%#${decodedTag}%`;
      
      const { data: postsData, error } = await supabase
        .from('posts')
        .select('*')
        .ilike('content', searchPattern)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;

      const postsWithDetails = await Promise.all(
        (postsData || []).map(async (post) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('username, display_name, avatar_url, is_verified')
            .eq('user_id', post.user_id)
            .maybeSingle();

          const { data: reactionsData } = await supabase
            .from('reactions')
            .select('reaction_type, user_id')
            .eq('post_id', post.id);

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
            .eq('post_id', post.id);

          const { count: repostsCount } = await supabase
            .from('reposts')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          let reposted = false;
          let bookmarked = false;
          if (user) {
            const { data: repostData } = await supabase
              .from('reposts')
              .select('id')
              .eq('post_id', post.id)
              .eq('user_id', user.id)
              .maybeSingle();
            reposted = !!repostData;

            const { data: bookmarkData } = await supabase
              .from('bookmarks')
              .select('id')
              .eq('post_id', post.id)
              .eq('user_id', user.id)
              .maybeSingle();
            bookmarked = !!bookmarkData;
          }

          return {
            id: post.id,
            content: post.content,
            image_url: post.image_url,
            created_at: post.created_at,
            user_id: post.user_id,
            profile: profileData,
            reactions,
            comments_count: commentsCount || 0,
            bookmarked,
            reposted,
            reposts_count: repostsCount || 0,
            is_verified: profileData?.is_verified || false,
          };
        })
      );

      return postsWithDetails;
    },
    enabled: !!decodedTag,
  });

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

  return (
    <>
      <SEOHead 
        title={`#${decodedTag} - Holly`}
        description={`Explore posts about #${decodedTag} on Holly. Join the conversation and share your thoughts.`}
        url={`https://holly.social/hashtag/${encodeURIComponent(decodedTag)}`}
      />
      <ResponsiveLayout title={`#${decodedTag}`}>
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/explore">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Hash className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold">{decodedTag}</h1>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center min-h-[50vh]">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="divide-y divide-border">
            {posts.map((post) => (
              <EnhancedPost 
                key={post.id} 
                post={post}
                onReact={handleReact}
                onBookmark={handleBookmark}
                onCommentClick={setCommentsPostId}
                onRepost={handleRepost}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
            <Hash className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold mb-2">No posts yet</h2>
            <p className="text-muted-foreground mb-4">
              Be the first to post about #{decodedTag}
            </p>
            <Button asChild>
              <Link to="/">Create a post</Link>
            </Button>
          </div>
        )}

        <CommentsDialog
          open={!!commentsPostId}
          postId={commentsPostId}
          onClose={() => setCommentsPostId(null)}
        />
      </ResponsiveLayout>
    </>
  );
};

export default HashtagPage;
