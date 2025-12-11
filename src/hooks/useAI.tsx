import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

interface ToneVariations {
  professional: string;
  casual: string;
  inspirational: string;
}

interface TrendingTopic {
  category: string;
  title: string;
  posts: string;
  description: string;
}

interface ReplySuggestion {
  tone: string;
  emoji: string;
  text: string;
}

export function useAICompose() {
  const [loading, setLoading] = useState(false);

  const improve = useCallback(async (content: string): Promise<string | null> => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-compose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, action: 'improve' }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to improve post');
      }
      
      const data = await response.json();
      return data.result;
    } catch (error) {
      toast({ title: 'AI Error', description: error instanceof Error ? error.message : 'Failed to improve post', variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const engage = useCallback(async (content: string): Promise<string | null> => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-compose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, action: 'engage' }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to make post engaging');
      }
      
      const data = await response.json();
      return data.result;
    } catch (error) {
      toast({ title: 'AI Error', description: error instanceof Error ? error.message : 'Failed to make engaging', variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const suggestHashtags = useCallback(async (content: string): Promise<string | null> => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-compose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, action: 'hashtags' }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to suggest hashtags');
      }
      
      const data = await response.json();
      return data.result;
    } catch (error) {
      toast({ title: 'AI Error', description: error instanceof Error ? error.message : 'Failed to suggest hashtags', variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getToneVariations = useCallback(async (content: string): Promise<ToneVariations | null> => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-compose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, action: 'tone' }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate tone variations');
      }
      
      const data = await response.json();
      try {
        return JSON.parse(data.result);
      } catch {
        return null;
      }
    } catch (error) {
      toast({ title: 'AI Error', description: error instanceof Error ? error.message : 'Failed to generate variations', variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { improve, engage, suggestHashtags, getToneVariations, loading };
}

export function useAITrending() {
  const [trends, setTrends] = useState<TrendingTopic[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTrends = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-trending`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch trends');
      }
      
      const data = await response.json();
      setTrends(data.trends || []);
    } catch (error) {
      console.error('Failed to fetch AI trends:', error);
      // Don't show toast for trending - fail silently to fallback
    } finally {
      setLoading(false);
    }
  }, []);

  return { trends, fetchTrends, loading };
}

export function useAIReply() {
  const [suggestions, setSuggestions] = useState<ReplySuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const getSuggestions = useCallback(async (postContent: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postContent }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get reply suggestions');
      }
      
      const data = await response.json();
      setSuggestions(data.suggestions || []);
      return data.suggestions || [];
    } catch (error) {
      toast({ title: 'AI Error', description: error instanceof Error ? error.message : 'Failed to get suggestions', variant: 'destructive' });
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return { suggestions, getSuggestions, clearSuggestions, loading };
}
