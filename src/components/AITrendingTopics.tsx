import { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useAITrending } from '@/hooks/useAI';
import { cn } from '@/lib/utils';

// Fallback trends if AI fails
const fallbackTrends = [
  { category: 'Technology', title: 'AI Revolution', posts: '24.5K', description: 'Latest developments in artificial intelligence' },
  { category: 'Entertainment', title: 'Streaming Wars', posts: '18.2K', description: 'New content drops across platforms' },
  { category: 'Sports', title: 'Championship Finals', posts: '45.1K', description: 'Teams compete for the ultimate prize' },
  { category: 'Business', title: 'Market Updates', posts: '12.8K', description: 'Stock market movements and analysis' },
  { category: 'Science', title: 'Space Discovery', posts: '8.9K', description: 'New findings from space exploration' },
];

const AITrendingTopics = () => {
  const { trends, fetchTrends, loading } = useAITrending();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const displayTrends = trends.length > 0 ? trends : fallbackTrends;

  useEffect(() => {
    if (!hasFetched) {
      fetchTrends();
      setHasFetched(true);
    }
  }, [fetchTrends, hasFetched]);

  const handleRefresh = () => {
    fetchTrends();
  };

  return (
    <div className="bg-secondary/30 rounded-2xl overflow-hidden">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-foreground">What's happening</h2>
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 rounded-full hover:bg-secondary transition-colors"
          title="Refresh trends"
        >
          <RefreshCw className={cn("w-4 h-4 text-muted-foreground", loading && "animate-spin")} />
        </button>
      </div>

      <div className="divide-y divide-border">
        {displayTrends.map((trend, index) => (
          <div
            key={index}
            className="hover:bg-secondary/50 transition-colors cursor-pointer"
          >
            <div
              className="p-4"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {trend.category} · Trending
                  </p>
                  <p className="font-bold text-foreground mt-0.5">{trend.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{trend.posts} posts</p>
                </div>
                <button className="p-1 text-muted-foreground hover:text-primary transition-colors">
                  {expandedIndex === index ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              {expandedIndex === index && trend.description && (
                <div className="mt-2 pt-2 border-t border-border">
                  <p className="text-sm text-muted-foreground flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                    {trend.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4">
        <button className="text-primary hover:underline text-sm">
          Show more
        </button>
      </div>
    </div>
  );
};

export default AITrendingTopics;
