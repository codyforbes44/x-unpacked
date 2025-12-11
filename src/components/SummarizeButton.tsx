import { useState } from 'react';
import { Sparkles, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSummarize } from '@/hooks/useSummarize';

interface SummarizeButtonProps {
  content: string;
  type?: 'post' | 'thread';
}

export const SummarizeButton = ({ content, type = 'post' }: SummarizeButtonProps) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const { summarize, loading } = useSummarize();

  const handleSummarize = async () => {
    if (summary) {
      setShowSummary(true);
      return;
    }

    const result = await summarize(content, type);
    if (result) {
      setSummary(result);
      setShowSummary(true);
    }
  };

  if (content.length < 200) return null; // Only show for longer content

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs text-muted-foreground hover:text-primary"
        onClick={handleSummarize}
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
        ) : (
          <Sparkles className="w-3 h-3 mr-1" />
        )}
        {summary ? 'View summary' : 'Summarize'}
      </Button>

      {showSummary && summary && (
        <div className="mt-2 p-3 bg-primary/5 border border-primary/20 rounded-lg relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6"
            onClick={() => setShowSummary(false)}
          >
            <X className="w-3 h-3" />
          </Button>
          <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-primary mb-1">AI Summary</p>
              <p className="text-sm">{summary}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
