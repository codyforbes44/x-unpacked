import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './use-toast';

export const useSummarize = () => {
  const [loading, setLoading] = useState(false);
  const [summaries, setSummaries] = useState<Map<string, string>>(new Map());
  const { toast } = useToast();

  const summarize = async (content: string, type: 'post' | 'thread' = 'post'): Promise<string | null> => {
    const cacheKey = `${content.slice(0, 50)}_${type}`;
    
    // Check cache
    if (summaries.has(cacheKey)) {
      return summaries.get(cacheKey)!;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-summarize', {
        body: { content, type },
      });

      if (error) throw error;

      const summary = data.summary;
      
      // Cache the summary
      setSummaries(prev => new Map(prev).set(cacheKey, summary));

      return summary;
    } catch (error: any) {
      console.error('Summarize error:', error);
      toast({
        title: "Summary failed",
        description: error.message || "Could not summarize the content",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const summarizeThread = async (posts: string[]): Promise<string | null> => {
    const combinedContent = posts.join('\n\n---\n\n');
    return summarize(combinedContent, 'thread');
  };

  return {
    summarize,
    summarizeThread,
    loading,
  };
};
