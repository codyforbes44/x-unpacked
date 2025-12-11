import { useState } from 'react';
import { Mic, Square, X, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVoiceNotes } from '@/hooks/useVoiceNotes';
import { cn } from '@/lib/utils';

interface VoiceRecorderProps {
  onSend: (audioUrl: string) => Promise<void>;
}

export const VoiceRecorder = ({ onSend }: VoiceRecorderProps) => {
  const [isSending, setIsSending] = useState(false);
  const {
    isRecording,
    audioUrl,
    duration,
    startRecording,
    stopRecording,
    cancelRecording,
    uploadVoiceNote,
    formatDuration,
  } = useVoiceNotes();

  const handleStartRecording = async () => {
    await startRecording();
  };

  const handleSend = async () => {
    if (!audioUrl) return;

    setIsSending(true);
    const url = await uploadVoiceNote();
    if (url) {
      await onSend(url);
    }
    cancelRecording();
    setIsSending(false);
  };

  // Show recording interface
  if (isRecording || audioUrl) {
    return (
      <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
        {isRecording ? (
          <>
            <div className="flex items-center gap-2 flex-1">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-mono">{formatDuration(duration)}</span>
              <div className="flex-1 h-1 bg-muted-foreground/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 transition-all"
                  style={{ width: `${Math.min((duration / 60) * 100, 100)}%` }}
                />
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={cancelRecording}
            >
              <X className="w-4 h-4" />
            </Button>
            <Button
              variant="default"
              size="icon"
              className="h-8 w-8"
              onClick={stopRecording}
            >
              <Square className="w-4 h-4" />
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 flex-1">
              <span className="text-sm">{formatDuration(duration)} recorded</span>
              <audio src={audioUrl!} controls className="h-8 flex-1" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={cancelRecording}
            >
              <X className="w-4 h-4" />
            </Button>
            <Button
              variant="default"
              size="icon"
              className="h-8 w-8"
              onClick={handleSend}
              disabled={isSending}
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </>
        )}
      </div>
    );
  }

  // Show mic button
  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        "h-9 w-9 transition-colors",
        isRecording && "text-red-500"
      )}
      onClick={handleStartRecording}
    >
      <Mic className="w-5 h-5" />
    </Button>
  );
};
