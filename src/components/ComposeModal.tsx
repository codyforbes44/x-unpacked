import { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePosts } from "@/hooks/usePosts";
import { toast } from "sonner";
import BaseCompose, { BaseComposeRef } from "@/components/BaseCompose";

interface ComposeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ComposeModal = ({ open, onOpenChange }: ComposeModalProps) => {
  const { createPost } = usePosts();
  const composeRef = useRef<BaseComposeRef>(null);

  const handlePost = async (content: string, imageUrl?: string) => {
    const success = await createPost(content, imageUrl);
    if (success) {
      onOpenChange(false);
    }
    return success;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] p-0">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle className="text-lg font-semibold">Create Post</DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <BaseCompose
            ref={composeRef}
            onPost={handlePost}
            maxChars={500}
            placeholder="What's happening?"
            textSize="lg"
            minHeight="120px"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ComposeModal;
