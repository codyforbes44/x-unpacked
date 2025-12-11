import { useRef, useState } from 'react';
import { Image, X, Loader2 } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';
import { cn } from '@/lib/utils';

interface ImageUploadButtonProps {
  onImageSelect: (url: string | null) => void;
  selectedImage: string | null;
  disabled?: boolean;
}

const ImageUploadButton = ({ onImageSelect, selectedImage, disabled }: ImageUploadButtonProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadImage, uploading } = useImageUpload();
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = async (file: File) => {
    const url = await uploadImage(file);
    if (url) {
      onImageSelect(url);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const removeImage = () => {
    onImageSelect(null);
  };

  if (selectedImage) {
    return (
      <div className="relative mt-3 rounded-xl overflow-hidden border border-border">
        <img src={selectedImage} alt="Selected" className="w-full max-h-64 object-cover" />
        <button
          onClick={removeImage}
          className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-background rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleChange}
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || uploading}
        className={cn(
          'p-2 rounded-full hover:bg-primary/10 text-primary transition-colors',
          dragOver && 'bg-primary/20',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        {uploading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Image className="w-5 h-5" />
        )}
      </button>
    </div>
  );
};

export default ImageUploadButton;
