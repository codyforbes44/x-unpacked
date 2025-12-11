import { useState } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useImageUpload } from '@/hooks/useImageUpload';

interface StoryCreatorProps {
  onClose: () => void;
  onCreate: (imageUrl: string, caption?: string) => Promise<boolean>;
}

export const StoryCreator = ({ onClose, onCreate }: StoryCreatorProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { uploadImage, uploading } = useImageUpload();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = await uploadImage(file);
    if (url) {
      setImageUrl(url);
    }
  };

  const handleSubmit = async () => {
    if (!imageUrl) return;

    setIsSubmitting(true);
    const success = await onCreate(imageUrl, caption || undefined);
    setIsSubmitting(false);

    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold">Create Story</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {!imageUrl ? (
            <label className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploading}
              />
              {uploading ? (
                <Loader2 className="w-10 h-10 text-muted-foreground animate-spin" />
              ) : (
                <>
                  <Upload className="w-10 h-10 text-muted-foreground mb-2" />
                  <span className="text-muted-foreground text-sm">Click to upload an image</span>
                  <span className="text-muted-foreground text-xs mt-1">JPG, PNG or GIF • Max 5MB</span>
                </>
              )}
            </label>
          ) : (
            <div className="relative">
              <img
                src={imageUrl}
                alt="Story preview"
                className="w-full h-64 object-cover rounded-xl"
              />
              <Button
                variant="secondary"
                size="icon"
                className="absolute top-2 right-2"
                onClick={() => setImageUrl(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          <Textarea
            placeholder="Add a caption (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={200}
            className="resize-none"
          />

          <p className="text-xs text-muted-foreground">
            Your story will be visible for 24 hours
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!imageUrl || isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Share Story'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
