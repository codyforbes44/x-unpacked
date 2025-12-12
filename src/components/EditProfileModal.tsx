import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, User, Loader2, ImageIcon } from 'lucide-react';
import { ProfileWithStats } from '@/hooks/useProfile';
import ImageCropper from './ImageCropper';

interface EditProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ProfileWithStats;
  onSave: (updates: { display_name?: string; bio?: string; avatar_url?: string; cover_url?: string }) => Promise<{ error: any }>;
  onUploadAvatar: (file: File) => Promise<{ url: string | null; error: any }>;
  onUploadCover: (file: File) => Promise<{ url: string | null; error: any }>;
}

type CropMode = 'avatar' | 'cover' | null;

const EditProfileModal = ({ open, onOpenChange, profile, onSave, onUploadAvatar, onUploadCover }: EditProfileModalProps) => {
  const [displayName, setDisplayName] = useState(profile.display_name || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [coverUrl, setCoverUrl] = useState(profile.cover_url || '');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  
  // Cropper state
  const [cropperOpen, setCropperOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [cropMode, setCropMode] = useState<CropMode>(null);
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    avatarInputRef.current?.click();
  };

  const handleCoverClick = () => {
    coverInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read the file and open the cropper
    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setCropMode('avatar');
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
    
    // Reset input
    if (avatarInputRef.current) {
      avatarInputRef.current.value = '';
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read the file and open the cropper
    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setCropMode('cover');
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);
    
    // Reset input
    if (coverInputRef.current) {
      coverInputRef.current.value = '';
    }
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    if (cropMode === 'avatar') {
      setUploadingAvatar(true);
      const file = new File([croppedBlob], 'avatar.png', { type: 'image/png' });
      const { url, error } = await onUploadAvatar(file);
      setUploadingAvatar(false);
      
      if (url && !error) {
        setAvatarUrl(url);
      }
    } else if (cropMode === 'cover') {
      setUploadingCover(true);
      const file = new File([croppedBlob], 'cover.png', { type: 'image/png' });
      const { url, error } = await onUploadCover(file);
      setUploadingCover(false);

      if (url && !error) {
        setCoverUrl(url);
      }
    }
    
    setImageToCrop(null);
    setCropMode(null);
  };

  const handleSave = async () => {
    setSaving(true);
    await onSave({
      display_name: displayName,
      bio: bio,
      avatar_url: avatarUrl,
      cover_url: coverUrl
    });
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle>Edit profile</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Cover Photo */}
            <div 
              className="relative h-32 bg-gradient-to-r from-primary/30 to-primary/10 cursor-pointer group"
              onClick={handleCoverClick}
            >
              {coverUrl && (
                <img 
                  src={coverUrl} 
                  alt="Cover" 
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {uploadingCover ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <ImageIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Change cover</span>
                  </div>
                )}
              </div>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverChange}
              />
            </div>

            {/* Avatar - overlapping cover */}
            <div className="px-4 -mt-12">
              <div className="relative inline-block">
                <Avatar className="w-20 h-20 border-4 border-background cursor-pointer" onClick={handleAvatarClick}>
                  <AvatarImage src={avatarUrl} />
                  <AvatarFallback className="bg-primary/20">
                    <User className="w-10 h-10 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div 
                  className="absolute inset-0 rounded-full bg-background/60 flex items-center justify-center cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
                  onClick={handleAvatarClick}
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6" />
                  )}
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
            </div>

            <div className="px-4 space-y-4">
              {/* Display Name */}
              <div className="space-y-2">
                <Label htmlFor="displayName">Name</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your display name"
                  maxLength={50}
                />
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself"
                  maxLength={160}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground text-right">{bio.length}/160</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 p-4 border-t border-border">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving || uploadingAvatar || uploadingCover}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Cropper Modal */}
      {imageToCrop && (
        <ImageCropper
          open={cropperOpen}
          onOpenChange={(open) => {
            setCropperOpen(open);
            if (!open) {
              setImageToCrop(null);
              setCropMode(null);
            }
          }}
          imageSrc={imageToCrop}
          aspectRatio={cropMode === 'cover' ? 3 : 1}
          circularCrop={cropMode === 'avatar'}
          onCropComplete={handleCropComplete}
        />
      )}
    </>
  );
};

export default EditProfileModal;