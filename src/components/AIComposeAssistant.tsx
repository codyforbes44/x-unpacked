import { useState } from 'react';
import { Sparkles, Wand2, Hash, Palette, Loader2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAICompose } from '@/hooks/useAI';
import { cn } from '@/lib/utils';

interface AIComposeAssistantProps {
  content: string;
  onApply: (newContent: string) => void;
  disabled?: boolean;
}

type AIAction = 'improve' | 'engage' | 'hashtags' | 'tone';

interface ToneVariations {
  professional: string;
  casual: string;
  inspirational: string;
}

const AIComposeAssistant = ({ content, onApply, disabled }: AIComposeAssistantProps) => {
  const [open, setOpen] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [toneVariations, setToneVariations] = useState<ToneVariations | null>(null);
  const [activeAction, setActiveAction] = useState<AIAction | null>(null);
  const { improve, engage, suggestHashtags, getToneVariations, loading } = useAICompose();

  const handleAction = async (action: AIAction) => {
    if (!content.trim()) return;
    
    setActiveAction(action);
    setSuggestion(null);
    setToneVariations(null);

    let result: string | ToneVariations | null = null;

    switch (action) {
      case 'improve':
        result = await improve(content);
        if (result) setSuggestion(result as string);
        break;
      case 'engage':
        result = await engage(content);
        if (result) setSuggestion(result as string);
        break;
      case 'hashtags':
        result = await suggestHashtags(content);
        if (result) setSuggestion(content + ' ' + result);
        break;
      case 'tone':
        result = await getToneVariations(content);
        if (result) setToneVariations(result as ToneVariations);
        break;
    }
  };

  const handleApply = (text: string) => {
    onApply(text);
    setSuggestion(null);
    setToneVariations(null);
    setActiveAction(null);
    setOpen(false);
  };

  const handleDismiss = () => {
    setSuggestion(null);
    setToneVariations(null);
    setActiveAction(null);
  };

  const actions = [
    { id: 'improve' as const, icon: Wand2, label: 'Improve Writing', description: 'Fix grammar & clarity' },
    { id: 'engage' as const, icon: Sparkles, label: 'Boost Engagement', description: 'Make it more viral' },
    { id: 'hashtags' as const, icon: Hash, label: 'Add Hashtags', description: 'Relevant trending tags' },
    { id: 'tone' as const, icon: Palette, label: 'Change Tone', description: '3 style variations' },
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          disabled={disabled || !content.trim()}
          className="text-primary hover:bg-primary/10 gap-1.5"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">AI Assist</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-3 border-b border-border">
          <h4 className="font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            AI Writing Assistant
          </h4>
          <p className="text-xs text-muted-foreground mt-1">Enhance your post with AI</p>
        </div>

        {/* Actions */}
        {!suggestion && !toneVariations && (
          <div className="p-2 space-y-1">
            {actions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleAction(action.id)}
                disabled={loading}
                className={cn(
                  "w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-left",
                  "hover:bg-secondary",
                  loading && activeAction === action.id && "bg-secondary"
                )}
              >
                <div className="p-2 rounded-full bg-primary/10">
                  {loading && activeAction === action.id ? (
                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  ) : (
                    <action.icon className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">{action.label}</p>
                  <p className="text-xs text-muted-foreground">{action.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Single Suggestion */}
        {suggestion && !toneVariations && (
          <div className="p-3 space-y-3">
            <div className="p-3 rounded-lg bg-secondary/50 border border-border">
              <p className="text-sm text-foreground">{suggestion}</p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => handleApply(suggestion)}
                className="flex-1 gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Apply
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDismiss}
                className="gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Tone Variations */}
        {toneVariations && (
          <div className="p-3 space-y-2">
            {Object.entries(toneVariations).map(([tone, text]) => (
              <button
                key={tone}
                onClick={() => handleApply(text)}
                className="w-full p-3 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors text-left"
              >
                <p className="text-xs font-medium text-primary capitalize mb-1">{tone}</p>
                <p className="text-sm text-foreground line-clamp-2">{text}</p>
              </button>
            ))}
            <Button
              size="sm"
              variant="outline"
              onClick={handleDismiss}
              className="w-full mt-2"
            >
              Cancel
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default AIComposeAssistant;
