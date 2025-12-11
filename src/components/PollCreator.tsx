import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus, BarChart3 } from 'lucide-react';

interface PollCreatorProps {
  onCreatePoll: (question: string, options: string[], duration: number) => void;
  onCancel: () => void;
}

const DURATION_OPTIONS = [
  { label: '1 hour', value: 1 },
  { label: '6 hours', value: 6 },
  { label: '1 day', value: 24 },
  { label: '3 days', value: 72 },
  { label: '7 days', value: 168 },
];

export const PollCreator = ({ onCreatePoll, onCancel }: PollCreatorProps) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [duration, setDuration] = useState(24);

  const addOption = () => {
    if (options.length < 4) {
      setOptions([...options, '']);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = () => {
    const filledOptions = options.filter(o => o.trim());
    if (question.trim() && filledOptions.length >= 2) {
      onCreatePoll(question.trim(), filledOptions, duration);
    }
  };

  const isValid = question.trim() && options.filter(o => o.trim()).length >= 2;

  return (
    <div className="border border-border rounded-xl p-4 bg-muted/30">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-primary" />
        <span className="font-semibold">Create Poll</span>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto h-8 w-8"
          onClick={onCancel}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <Input
        placeholder="Ask a question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="mb-4"
        maxLength={280}
      />

      <div className="space-y-2 mb-4">
        {options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
              maxLength={100}
            />
            {options.length > 2 && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => removeOption(index)}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {options.length < 4 && (
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 text-primary"
          onClick={addOption}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add option
        </Button>
      )}

      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm text-muted-foreground">Poll length:</span>
        <select
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          className="bg-background border border-border rounded-lg px-3 py-1.5 text-sm"
        >
          {DURATION_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!isValid} className="flex-1">
          Add Poll
        </Button>
      </div>
    </div>
  );
};
