import { Share, Copy, Check, Twitter, Facebook, Linkedin } from 'lucide-react';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ShareButtonProps {
  url: string;
  title: string;
  text?: string;
  className?: string;
}

const ShareButton = ({ url, title, text, className }: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);
  const fullUrl = url.startsWith('http') ? url : `https://holly.social${url}`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: text || title,
          url: fullUrl,
        });
      } catch (err) {
        // User cancelled or share failed - ignore
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast({ title: 'Link copied to clipboard' });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({ title: 'Failed to copy link', variant: 'destructive' });
    }
  };

  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text || title)}&url=${encodeURIComponent(fullUrl)}`;
    window.open(twitterUrl, '_blank', 'width=550,height=420');
  };

  const handleFacebookShare = () => {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`;
    window.open(fbUrl, '_blank', 'width=550,height=420');
  };

  const handleLinkedInShare = () => {
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(fullUrl)}`;
    window.open(linkedInUrl, '_blank', 'width=550,height=420');
  };

  // Use native share on mobile if available
  if (typeof navigator !== 'undefined' && navigator.share) {
    return (
      <button
        onClick={handleNativeShare}
        className={`flex items-center gap-1 sm:gap-1.5 text-muted-foreground hover:text-primary active:scale-95 transition-all group ${className}`}
      >
        <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
          <Share className="w-4 h-4" />
        </div>
      </button>
    );
  }

  // Fallback dropdown for desktop
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`flex items-center gap-1 sm:gap-1.5 text-muted-foreground hover:text-primary active:scale-95 transition-all group ${className}`}
        >
          <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
            <Share className="w-4 h-4" />
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleCopyLink}>
          {copied ? (
            <Check className="w-4 h-4 mr-2 text-green-500" />
          ) : (
            <Copy className="w-4 h-4 mr-2" />
          )}
          Copy link
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleTwitterShare}>
          <Twitter className="w-4 h-4 mr-2" />
          Share on X
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleFacebookShare}>
          <Facebook className="w-4 h-4 mr-2" />
          Share on Facebook
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLinkedInShare}>
          <Linkedin className="w-4 h-4 mr-2" />
          Share on LinkedIn
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ShareButton;
