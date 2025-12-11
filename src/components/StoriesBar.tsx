import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Plus } from 'lucide-react';
import { useStories, StoryGroup } from '@/hooks/useStories';
import { useAuth } from '@/hooks/useAuth';
import { StoryViewer } from './StoryViewer';
import { StoryCreator } from './StoryCreator';
import { cn } from '@/lib/utils';

export const StoriesBar = () => {
  const { stories, loading, createStory } = useStories();
  const { user } = useAuth();
  const [selectedGroup, setSelectedGroup] = useState<StoryGroup | null>(null);
  const [showCreator, setShowCreator] = useState(false);

  if (loading) {
    return (
      <div className="flex gap-4 px-4 py-4 overflow-x-auto border-b border-border">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1 animate-pulse">
            <div className="w-16 h-16 rounded-full bg-muted" />
            <div className="h-3 w-12 bg-muted rounded" />
          </div>
        ))}
      </div>
    );
  }

  const hasOwnStory = stories.some(g => g.user_id === user?.id);

  return (
    <>
      <div className="flex gap-4 px-4 py-4 overflow-x-auto border-b border-border scrollbar-hide">
        {/* Add story button */}
        {user && (
          <button
            onClick={() => setShowCreator(true)}
            className="flex flex-col items-center gap-1 shrink-0"
          >
            <div className={cn(
              "relative w-16 h-16 rounded-full flex items-center justify-center",
              hasOwnStory 
                ? "bg-gradient-to-br from-primary to-primary/60" 
                : "bg-muted border-2 border-dashed border-border"
            )}>
              {hasOwnStory ? (
                <Avatar className="w-14 h-14 border-2 border-background">
                  <AvatarImage src={stories.find(g => g.user_id === user.id)?.profile.avatar_url} />
                  <AvatarFallback>
                    {user.email?.[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <Plus className="w-6 h-6 text-muted-foreground" />
              )}
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center border-2 border-background">
                <Plus className="w-3 h-3 text-primary-foreground" />
              </div>
            </div>
            <span className="text-xs text-muted-foreground">Your story</span>
          </button>
        )}

        {/* Other users' stories */}
        {stories
          .filter(g => g.user_id !== user?.id)
          .map((group) => (
            <button
              key={group.user_id}
              onClick={() => setSelectedGroup(group)}
              className="flex flex-col items-center gap-1 shrink-0"
            >
              <div className={cn(
                "p-0.5 rounded-full",
                group.has_unviewed 
                  ? "bg-gradient-to-br from-primary via-accent to-primary" 
                  : "bg-muted"
              )}>
                <Avatar className="w-14 h-14 border-2 border-background">
                  <AvatarImage src={group.profile.avatar_url} />
                  <AvatarFallback>
                    {group.profile.display_name?.[0] || group.profile.username[0]}
                  </AvatarFallback>
                </Avatar>
              </div>
              <span className="text-xs text-muted-foreground truncate max-w-16">
                {group.profile.username}
              </span>
            </button>
          ))}
      </div>

      {/* Story viewer modal */}
      {selectedGroup && (
        <StoryViewer
          group={selectedGroup}
          onClose={() => setSelectedGroup(null)}
        />
      )}

      {/* Story creator modal */}
      {showCreator && (
        <StoryCreator
          onClose={() => setShowCreator(false)}
          onCreate={createStory}
        />
      )}
    </>
  );
};
