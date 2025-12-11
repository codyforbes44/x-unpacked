import { useState } from "react";
import { Image, Smile, Calendar, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ComposePostProps {
  onPost?: (content: string) => void;
}

const ComposePost = ({ onPost }: ComposePostProps) => {
  const [content, setContent] = useState("");
  const maxLength = 280;

  const handlePost = () => {
    if (content.trim() && onPost) {
      onPost(content);
      setContent("");
    }
  };

  const progress = (content.length / maxLength) * 100;
  const isOverLimit = content.length > maxLength;
  const remainingChars = maxLength - content.length;

  return (
    <div className="border-b border-x-border p-4">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="h-10 w-10 rounded-full bg-muted flex-shrink-0 flex items-center justify-center">
          <User className="h-5 w-5 text-muted-foreground" />
        </div>

        {/* Input Area */}
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What is happening?!"
            className="w-full bg-transparent text-xl placeholder:text-muted-foreground resize-none outline-none min-h-[80px] py-3"
            rows={2}
          />

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-x-border">
            <div className="flex gap-1">
              {[Image, Smile, Calendar, MapPin].map((Icon, i) => (
                <button
                  key={i}
                  className="p-2 rounded-full hover:bg-primary/10 text-primary transition-colors"
                >
                  <Icon className="h-5 w-5" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {/* Character Counter */}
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
                disabled={!content.trim() || isOverLimit}
                className="rounded-full px-5 font-bold bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
              >
                Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComposePost;
