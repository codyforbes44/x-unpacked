import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { usePosts } from "@/hooks/usePosts";
import { toast } from "sonner";
import ImageUploadButton from "@/components/ImageUploadButton";
import AIComposeAssistant from "@/components/AIComposeAssistant";

interface ComposeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ComposeModal = ({ open, onOpenChange }: ComposeModalProps) => {
  const { user, profile } = useAuth();
  const { createPost } = usePosts();
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);

  const maxLength = 280;
  const isOverLimit = content.length > maxLength;
  const remainingChars = maxLength - content.length;
  const progress = (content.length / maxLength) * 100;

  const handlePost = async () => {
    if (!content.trim() || isOverLimit || !user) return;

    setIsPosting(true);
    try {
      await createPost(content, imageUrl || undefined);
      toast.success("Post created!");
      setContent("");
      setImageUrl(null);
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to create post");
    } finally {
      setIsPosting(false);
    }
  };

  const handleAIContent = (newContent: string) => {
    setContent(newContent);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle className="text-lg font-semibold">Create Post</DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <div className="flex gap-3">
            {/* Avatar */}
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt=""
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="font-bold text-primary">
                  {profile?.display_name?.charAt(0) || profile?.username?.charAt(0) || "U"}
                </span>
              </div>
            )}

            {/* Content area */}
            <div className="flex-1">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's happening?"
                className="w-full min-h-[120px] bg-transparent border-none resize-none text-lg placeholder:text-muted-foreground focus-visible:ring-0 p-0"
              />

            </div>
          </div>

          {/* Image preview from ImageUploadButton is shown inline */}
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-border">
            <div className="flex gap-1">
              <ImageUploadButton onImageSelect={setImageUrl} selectedImage={imageUrl} />
              <AIComposeAssistant content={content} onApply={handleAIContent} />
            </div>

            <div className="flex items-center gap-3">
              {/* Character counter */}
              {content.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="relative h-5 w-5">
                    <svg className="h-5 w-5 -rotate-90">
                      <circle
                        cx="10"
                        cy="10"
                        r="8"
                        fill="none"
                        stroke="hsl(var(--muted))"
                        strokeWidth="2"
                      />
                      <circle
                        cx="10"
                        cy="10"
                        r="8"
                        fill="none"
                        stroke={isOverLimit ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
                        strokeWidth="2"
                        strokeDasharray={`${Math.min(progress, 100) * 0.502} 50.2`}
                        className="transition-all"
                      />
                    </svg>
                  </div>
                  {remainingChars <= 20 && (
                    <span className={`text-sm ${isOverLimit ? "text-destructive" : "text-muted-foreground"}`}>
                      {remainingChars}
                    </span>
                  )}
                </div>
              )}

              <Button
                onClick={handlePost}
                disabled={!content.trim() || isOverLimit || isPosting}
                className="rounded-full px-5 font-bold"
              >
                {isPosting ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ComposeModal;
