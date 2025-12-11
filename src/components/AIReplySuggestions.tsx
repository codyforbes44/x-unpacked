import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReplySuggestion {
  tone: string;
  emoji: string;
  text: string;
}

interface AIReplySuggestionsProps {
  suggestions: ReplySuggestion[];
  loading: boolean;
  onSelect: (text: string) => void;
}

const AIReplySuggestions = ({ suggestions, loading, onSelect }: AIReplySuggestionsProps) => {
  if (loading) {
    return (
      <div className="flex items-center gap-2 p-3 bg-secondary/30 rounded-lg mt-2">
        <Loader2 className="w-4 h-4 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground">Generating reply suggestions...</span>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="mt-2 p-2 bg-secondary/30 rounded-lg space-y-1.5">
      <p className="text-xs text-muted-foreground px-1 mb-2">✨ AI Reply Suggestions</p>
      {suggestions.map((suggestion, index) => (
        <button
          key={index}
          onClick={() => onSelect(suggestion.text)}
          className={cn(
            "w-full text-left p-2.5 rounded-lg transition-all",
            "bg-background/50 hover:bg-background border border-border hover:border-primary/50",
            "group"
          )}
        >
          <div className="flex items-start gap-2">
            <span className="text-lg flex-shrink-0">{suggestion.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground capitalize mb-0.5">{suggestion.tone}</p>
              <p className="text-sm text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                {suggestion.text}
              </p>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};

export default AIReplySuggestions;
