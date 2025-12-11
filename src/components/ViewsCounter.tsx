import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { useViews } from '@/hooks/useViews';

interface ViewsCounterProps {
  postId: string;
  initialViews?: number;
}

export const ViewsCounter = ({ postId, initialViews = 0 }: ViewsCounterProps) => {
  const [views, setViews] = useState(initialViews);
  const { trackView, getViewCount } = useViews();

  useEffect(() => {
    // Track the view
    trackView(postId);

    // Get updated count (optional, for real-time updates)
    const fetchViews = async () => {
      const count = await getViewCount(postId);
      if (count > 0) setViews(count);
    };
    fetchViews();
  }, [postId]);

  const formatViews = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className="flex items-center gap-1 text-muted-foreground text-xs">
      <Eye className="w-3.5 h-3.5" />
      <span>{formatViews(views)}</span>
    </div>
  );
};
