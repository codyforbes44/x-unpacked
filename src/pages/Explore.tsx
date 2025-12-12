import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import { useSearch } from '@/hooks/useSearch';
import { useAuth } from '@/hooks/useAuth';
import FollowButton from '@/components/FollowButton';
import { Search, TrendingUp, Users, Loader2, User, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

const Explore = () => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('trending');
  const { results, loading, search, getTrendingPosts, clearResults } = useSearch();
  const { user: currentUser } = useAuth();
  const [followingSet, setFollowingSet] = useState<Set<string>>(new Set());

  // Fetch current user's following list
  useEffect(() => {
    const fetchFollowing = async () => {
      if (!currentUser) return;
      const { data } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', currentUser.id);
      setFollowingSet(new Set((data || []).map(f => f.following_id)));
    };
    fetchFollowing();
  }, [currentUser]);

  useEffect(() => {
    if (activeTab === 'trending' && !query.trim()) {
      getTrendingPosts();
    }
  }, [activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        search(query);
        if (activeTab === 'trending') {
          setActiveTab('posts');
        }
      } else {
        clearResults();
        getTrendingPosts();
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleClearSearch = () => {
    setQuery('');
    setActiveTab('trending');
  };

  const handleFollowChange = (userId: string, isFollowing: boolean) => {
    setFollowingSet(prev => {
      const newSet = new Set(prev);
      if (isFollowing) {
        newSet.add(userId);
      } else {
        newSet.delete(userId);
      }
      return newSet;
    });
  };

  return (
    <>
      <SEOHead 
        title="Explore - Discover What's Trending on Holly"
        description="Find trending posts, discover new people, and explore conversations happening on Holly right now."
        url="https://holly.social/explore"
      />
      <ResponsiveLayout title="Explore" showRightSidebar={false}>
        {/* Search Bar */}
        <div className="sticky top-0 bg-background/95 backdrop-blur-md z-10 p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search posts and people..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-10 bg-muted/50 border-0 focus-visible:ring-1"
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={handleClearSearch}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Tabs - Horizontal scroll on mobile */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <ScrollArea className="w-full">
            <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent h-auto p-0 min-w-max">
              <TabsTrigger 
                value="trending" 
                className="flex-1 min-w-[100px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 sm:py-4 text-sm gap-1.5"
              >
                <TrendingUp className="w-4 h-4" />
                Trending
              </TabsTrigger>
              <TabsTrigger 
                value="posts" 
                className="flex-1 min-w-[80px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 sm:py-4 text-sm"
              >
                Posts
              </TabsTrigger>
              <TabsTrigger 
                value="people" 
                className="flex-1 min-w-[100px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 sm:py-4 text-sm gap-1.5"
              >
                <Users className="w-4 h-4" />
                People
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" className="invisible" />
          </ScrollArea>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <TabsContent value="trending" className="mt-0">
                {results.posts.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No trending posts yet</p>
                    <p className="text-sm">Be the first to post something!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {results.posts.map((post, index) => (
                      <Link 
                        key={post.id} 
                        to={`/post/${post.id}`}
                        className="block p-4 hover:bg-muted/50 active:bg-muted transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-lg sm:text-xl font-bold text-muted-foreground w-6">
                            {index + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Avatar className="w-5 h-5">
                                <AvatarImage src={post.profile?.avatar_url || ''} />
                                <AvatarFallback>
                                  <User className="w-3 h-3" />
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium truncate">
                                {post.profile?.display_name || post.profile?.username}
                              </span>
                              <span className="text-sm text-muted-foreground hidden sm:inline">
                                @{post.profile?.username}
                              </span>
                            </div>
                            <p className="text-sm line-clamp-2">{post.content}</p>
                            <div className="flex gap-4 mt-2 text-xs sm:text-sm text-muted-foreground">
                              <span>{post.reactions_count} reactions</span>
                              <span>{post.comments_count} comments</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="posts" className="mt-0">
                {!query.trim() ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Search for posts</p>
                    <p className="text-sm">Type something to find posts</p>
                  </div>
                ) : results.posts.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No posts found for "{query}"</p>
                    <p className="text-sm">Try a different search term</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {results.posts.map((post) => (
                      <Link 
                        key={post.id} 
                        to={`/post/${post.id}`}
                        className="block p-4 hover:bg-muted/50 active:bg-muted transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <Avatar className="w-10 h-10 flex-shrink-0">
                            <AvatarImage src={post.profile?.avatar_url || ''} />
                            <AvatarFallback>
                              <User className="w-5 h-5" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-semibold truncate">
                                {post.profile?.display_name || post.profile?.username}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                @{post.profile?.username}
                              </span>
                              <span className="text-muted-foreground text-sm">
                                · {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap text-sm sm:text-base">{post.content}</p>
                            {post.image_url && (
                              <img 
                                src={post.image_url} 
                                alt="" 
                                className="mt-2 rounded-xl max-h-48 sm:max-h-64 object-cover"
                              />
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="people" className="mt-0">
                {!query.trim() ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Search for people</p>
                    <p className="text-sm">Type a name or username to find users</p>
                  </div>
                ) : results.users.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No users found for "{query}"</p>
                    <p className="text-sm">Try a different search term</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {results.users.map((user) => (
                      <div 
                        key={user.user_id} 
                        className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                      >
                        <Link 
                          to={`/profile/${user.user_id}`}
                          className="flex items-center gap-3 flex-1 min-w-0"
                        >
                          <Avatar className="w-12 h-12 flex-shrink-0">
                            <AvatarImage src={user.avatar_url || ''} />
                            <AvatarFallback className="bg-primary/20">
                              <User className="w-6 h-6 text-primary" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{user.display_name || user.username}</p>
                            <p className="text-muted-foreground text-sm">@{user.username}</p>
                            {user.bio && (
                              <p className="text-sm mt-1 line-clamp-2 text-muted-foreground">{user.bio}</p>
                            )}
                          </div>
                        </Link>
                        
                        {currentUser && currentUser.id !== user.user_id && (
                          <FollowButton
                            userId={user.user_id}
                            isFollowing={followingSet.has(user.user_id)}
                            onFollowChange={(isFollowing) => handleFollowChange(user.user_id, isFollowing)}
                            className="shrink-0 ml-3"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </ResponsiveLayout>
    </>
  );
};

export default Explore;