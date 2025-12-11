import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import { useSearch } from '@/hooks/useSearch';
import { Search, TrendingUp, Users, Loader2, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';

const Explore = () => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('trending');
  const { results, loading, search, getTrendingPosts, clearResults } = useSearch();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (activeTab === 'trending') {
      getTrendingPosts();
    }
  }, [activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        search(query);
        setActiveTab('posts');
      } else {
        clearResults();
        getTrendingPosts();
        setActiveTab('trending');
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const SearchHeader = () => (
    <div className={`${isMobile ? 'p-3' : 'sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border'}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input 
          placeholder="Search Holly" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 rounded-full bg-muted border-none h-11"
        />
      </div>
    </div>
  );

  return (
    <>
      <SEOHead 
        title="Explore - Discover What's Trending on Holly"
        description="Find trending posts, discover new people, and explore conversations happening on Holly right now."
        url="https://holly.social/explore"
      />
      <ResponsiveLayout title="Explore" showRightSidebar={false}>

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
                      to="/"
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
              {results.posts.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No posts found</p>
                  <p className="text-sm">Try searching for something else</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {results.posts.map((post) => (
                    <Link 
                      key={post.id} 
                      to="/"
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
              {results.users.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No users found</p>
                  <p className="text-sm">Try searching for someone</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {results.users.map((user) => (
                    <Link 
                      key={user.user_id} 
                      to={`/profile/${user.user_id}`}
                      className="block p-4 hover:bg-muted/50 active:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12 flex-shrink-0">
                          <AvatarImage src={user.avatar_url || ''} />
                          <AvatarFallback>
                            <User className="w-6 h-6" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{user.display_name || user.username}</p>
                          <p className="text-muted-foreground text-sm">@{user.username}</p>
                          {user.bio && (
                            <p className="text-sm mt-1 line-clamp-2">{user.bio}</p>
                          )}
                        </div>
                      </div>
                    </Link>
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
