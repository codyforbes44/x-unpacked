import { useState } from 'react';
import { X, BadgeCheck, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useVerification } from '@/hooks/useVerification';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface VerificationRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const VerificationRequestModal = ({ open, onOpenChange }: VerificationRequestModalProps) => {
  const [reason, setReason] = useState('');
  const [links, setLinks] = useState<string[]>(['']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { submitRequest, request } = useVerification();

  const addLink = () => {
    if (links.length < 5) {
      setLinks([...links, '']);
    }
  };

  const updateLink = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks);
  };

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!reason.trim()) return;

    setIsSubmitting(true);
    const supportingLinks = links.filter(l => l.trim());
    const success = await submitRequest(reason.trim(), supportingLinks.length > 0 ? supportingLinks : undefined);
    setIsSubmitting(false);

    if (success) {
      onOpenChange(false);
    }
  };

  if (request) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-primary" />
              Verification Status
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className={`p-4 rounded-lg ${
              request.status === 'pending' ? 'bg-yellow-500/10 border border-yellow-500/20' :
              request.status === 'approved' ? 'bg-green-500/10 border border-green-500/20' :
              'bg-red-500/10 border border-red-500/20'
            }`}>
              <p className="font-medium capitalize">{request.status}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {request.status === 'pending' && 'Your verification request is being reviewed.'}
                {request.status === 'approved' && 'Congratulations! Your account is now verified.'}
                {request.status === 'rejected' && 'Your verification request was not approved.'}
              </p>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground">Submitted reason:</p>
              <p className="text-sm mt-1">{request.reason}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-primary" />
            Request Verification
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <label className="text-sm font-medium">Why should you be verified?</label>
            <Textarea
              placeholder="Explain why you're notable and should be verified. Include your profession, achievements, or public recognition..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-2"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-1">{reason.length}/500</p>
          </div>

          <div>
            <label className="text-sm font-medium">Supporting links (optional)</label>
            <p className="text-xs text-muted-foreground mb-2">
              Add links to news articles, official websites, or social profiles
            </p>
            <div className="space-y-2">
              {links.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="https://..."
                    value={link}
                    onChange={(e) => updateLink(index, e.target.value)}
                  />
                  {links.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLink(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {links.length < 5 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 text-primary"
                onClick={addLink}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add link
              </Button>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!reason.trim() || isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Submit Request'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
