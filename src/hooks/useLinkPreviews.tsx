import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface LinkPreview {
  url: string;
  title?: string;
  description?: string;
  image_url?: string;
  site_name?: string;
}

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

export const useLinkPreviews = () => {
  const [loading, setLoading] = useState(false);
  const [cache, setCache] = useState<Map<string, LinkPreview>>(new Map());

  const extractUrls = (text: string): string[] => {
    const matches = text.match(URL_REGEX);
    return matches || [];
  };

  const getPreview = async (url: string): Promise<LinkPreview | null> => {
    // Check cache first
    if (cache.has(url)) {
      return cache.get(url)!;
    }

    // Check database cache
    try {
      const { data: cached } = await supabase
        .from('link_previews')
        .select('*')
        .eq('url', url)
        .maybeSingle();

      if (cached) {
        const preview: LinkPreview = cached;
        setCache(prev => new Map(prev).set(url, preview));
        return preview;
      }
    } catch {
      // Continue to fetch
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('link-preview', {
        body: { url },
      });

      if (error) throw error;

      const preview: LinkPreview = data;

      // Cache in database
      try {
        await supabase
          .from('link_previews')
          .insert(preview);
      } catch {
        // Ignore duplicate insert errors
      }

      // Cache in memory
      setCache(prev => new Map(prev).set(url, preview));

      return preview;
    } catch (error) {
      console.error('Error fetching link preview:', error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getPreviewsForText = async (text: string): Promise<LinkPreview[]> => {
    const urls = extractUrls(text);
    const previews: LinkPreview[] = [];

    for (const url of urls.slice(0, 3)) { // Limit to 3 previews
      const preview = await getPreview(url);
      if (preview) {
        previews.push(preview);
      }
    }

    return previews;
  };

  return {
    extractUrls,
    getPreview,
    getPreviewsForText,
    loading,
  };
};
