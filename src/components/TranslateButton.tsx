import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Globe, Loader2, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TranslateButtonProps {
  text: string;
  onTranslate: (translatedText: string) => void;
  onClear: () => void;
  isTranslated: boolean;
}

export const TranslateButton = ({ text, onTranslate, onClear, isTranslated }: TranslateButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { translate, loading, languages } = useTranslation();

  const handleTranslate = async (targetLanguage: string) => {
    setIsOpen(false);
    const result = await translate(text, targetLanguage);
    if (result) {
      onTranslate(result);
    }
  };

  if (isTranslated) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs text-primary"
        onClick={onClear}
      >
        <X className="w-3 h-3 mr-1" />
        Show original
      </Button>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground hover:text-primary"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
          ) : (
            <Globe className="w-3 h-3 mr-1" />
          )}
          Translate
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-60 overflow-y-auto">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleTranslate(lang.code)}
          >
            {lang.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
