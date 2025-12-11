import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import { useSearch } from '@/hooks/useSearch';
import { Search, TrendingUp, Users, Loader2, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';

const Explore = () => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('trending');
  const { results, loading, search, getTrendingPosts, clearResults } = useSearch();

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

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto flex">
        <EnhancedSidebar />
        
        <main className="flex-1 border-x border-border min-h-screen max-w-2xl">
          {/* Search Header */}
          <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search Holly" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 rounded-full bg-muted border-none"
              />
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent h-auto p-0">
              <TabsTrigger 
                value="trending" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-4"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Trending
              </TabsTrigger>
              <TabsTrigger 
                value="posts" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-4"
              >
                Posts
              </TabsTrigger>
              <TabsTrigger 
                value="people" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-4"
              >
                <Users className="w-4 h-4 mr-2" />
                People
              </TabsTrigger>
            </TabsList>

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
                          className="block p-4 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-xl font-bold text-muted-foreground w-6">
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
                                <span className="text-sm font-medium">
                                  {post.profile?.display_name || post.profile?.username}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  @{post.profile?.username}
                                </span>
                              </div>
                              <p className="text-sm line-clamp-2">{post.content}</p>
                              <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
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
                          className="block p-4 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={post.profile?.avatar_url || ''} />
                              <AvatarFallback>
                                <User className="w-5 h-5" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold">
                                  {post.profile?.display_name || post.profile?.username}
                                </span>
                                <span className="text-muted-foreground">
                                  @{post.profile?.username}
                                </span>
                                <span className="text-muted-foreground">·</span>
                                <span className="text-muted-foreground text-sm">
                                  {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap">{post.content}</p>
                              {post.image_url && (
                                <img 
                                  src={post.image_url} 
                                  alt="" 
                                  className="mt-2 rounded-xl max-h-64 object-cover"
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
                          className="block p-4 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={user.avatar_url || ''} />
                              <AvatarFallback>
                                <User className="w-6 h-6" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold">{user.display_name || user.username}</p>
                              <p className="text-muted-foreground">@{user.username}</p>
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
        </main>
      </div>
    </div>
  );
};

export default Explore;
