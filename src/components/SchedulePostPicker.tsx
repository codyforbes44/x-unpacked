import { useState } from 'react';
import { Calendar, Clock, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';

interface SchedulePostPickerProps {
  onSchedule: (date: Date) => Promise<void>;
  onCancel: () => void;
  disabled?: boolean;
}

export const SchedulePostPicker = ({ onSchedule, onCancel, disabled }: SchedulePostPickerProps) => {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState('12:00');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSchedule = async () => {
    if (!date) return;

    const [hours, minutes] = time.split(':').map(Number);
    const scheduledDate = new Date(date);
    scheduledDate.setHours(hours, minutes, 0, 0);

    if (scheduledDate <= new Date()) {
      return; // Don't allow past dates
    }

    setIsSubmitting(true);
    await onSchedule(scheduledDate);
    setIsSubmitting(false);
  };

  const minDate = new Date();
  minDate.setHours(0, 0, 0, 0);

  const isValid = date && new Date(`${format(date, 'yyyy-MM-dd')}T${time}`) > new Date();

  return (
    <div className="border border-border rounded-xl p-4 bg-muted/30">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <span className="font-semibold">Schedule Post</span>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onCancel}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Date</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="w-4 h-4 mr-2" />
                {date ? format(date, 'PPP') : 'Select date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(date) => date < minDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Time</label>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="flex-1 bg-background border border-border rounded-lg px-3 py-2"
            />
          </div>
        </div>

        {date && (
          <p className="text-sm text-muted-foreground">
            Will be posted on {format(date, 'EEEE, MMMM d, yyyy')} at {time}
          </p>
        )}
      </div>

      <div className="flex gap-2 mt-4">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button
          onClick={handleSchedule}
          disabled={!isValid || isSubmitting || disabled}
          className="flex-1"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            'Schedule'
          )}
        </Button>
      </div>
    </div>
  );
};
