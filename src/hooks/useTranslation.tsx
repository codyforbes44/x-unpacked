import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './use-toast';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
];

export const useTranslation = () => {
  const [loading, setLoading] = useState(false);
  const [translations, setTranslations] = useState<Map<string, string>>(new Map());
  const { toast } = useToast();

  const translate = async (text: string, targetLanguage: string = 'en'): Promise<string | null> => {
    const cacheKey = `${text}_${targetLanguage}`;
    
    // Check cache
    if (translations.has(cacheKey)) {
      return translations.get(cacheKey)!;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-translate', {
        body: { text, targetLanguage },
      });

      if (error) throw error;

      const translated = data.translatedText;
      
      // Cache the translation
      setTranslations(prev => new Map(prev).set(cacheKey, translated));

      return translated;
    } catch (error: any) {
      console.error('Translation error:', error);
      toast({
        title: "Translation failed",
        description: error.message || "Could not translate the text",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const detectLanguage = async (text: string): Promise<string | null> => {
    // Simple detection based on character sets
    if (/[\u4e00-\u9fff]/.test(text)) return 'zh';
    if (/[\u3040-\u30ff]/.test(text)) return 'ja';
    if (/[\uac00-\ud7af]/.test(text)) return 'ko';
    if (/[\u0600-\u06ff]/.test(text)) return 'ar';
    if (/[\u0900-\u097f]/.test(text)) return 'hi';
    if (/[\u0400-\u04ff]/.test(text)) return 'ru';
    
    // Default to null for Latin-based scripts
    return null;
  };

  return {
    translate,
    detectLanguage,
    loading,
    languages: LANGUAGES,
  };
};
