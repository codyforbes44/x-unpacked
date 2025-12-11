import { useState, useEffect } from 'react';
import { useLinkPreviews, LinkPreview as LinkPreviewType } from '@/hooks/useLinkPreviews';
import { ExternalLink } from 'lucide-react';

interface LinkPreviewProps {
  url: string;
}

export const LinkPreview = ({ url }: LinkPreviewProps) => {
  const [preview, setPreview] = useState<LinkPreviewType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { getPreview } = useLinkPreviews();

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const data = await getPreview(url);
        setPreview(data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchPreview();
  }, [url]);

  if (loading) {
    return (
      <div className="mt-3 border border-border rounded-xl overflow-hidden animate-pulse">
        <div className="h-40 bg-muted" />
        <div className="p-3 space-y-2">
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (error || !preview || !preview.title) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 block border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-colors group"
    >
      {preview.image_url && (
        <div className="relative h-40 overflow-hidden bg-muted">
          <img
            src={preview.image_url}
            alt={preview.title || 'Link preview'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}
      
      <div className="p-3 bg-muted/30">
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
          <ExternalLink className="w-3 h-3" />
          <span>{preview.site_name || new URL(url).hostname}</span>
        </div>
        
        {preview.title && (
          <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
            {preview.title}
          </h4>
        )}
        
        {preview.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {preview.description}
          </p>
        )}
      </div>
    </a>
  );
};
