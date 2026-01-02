import BaseCompose from '@/components/BaseCompose';

interface EnhancedComposePostProps {
  onPost: (content: string, imageUrl?: string) => Promise<boolean>;
  onPostThread?: (posts: string[]) => Promise<boolean>;
}

const EnhancedComposePost = ({ onPost, onPostThread }: EnhancedComposePostProps) => {
  return (
    <div className="border-b border-border p-4">
      <BaseCompose 
        onPost={onPost}
        onPostThread={onPostThread}
        showThreadButton={!!onPostThread}
        maxChars={500}
        placeholder="What's happening?"
        textSize="xl"
        minHeight="80px"
      />
    </div>
  );
};

export default EnhancedComposePost;
