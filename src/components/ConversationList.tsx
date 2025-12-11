import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User } from 'lucide-react';
import { Conversation } from '@/hooks/useMessages';
import { formatDistanceToNow } from 'date-fns';

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

const ConversationList = ({ conversations, activeId, onSelect }: ConversationListProps) => {
  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <p>No conversations yet</p>
        <p className="text-sm mt-1">Start a conversation with someone!</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {conversations.map((conversation) => (
        <button
          key={conversation.id}
          onClick={() => onSelect(conversation.id)}
          className={`w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left ${
            activeId === conversation.id ? 'bg-muted' : ''
          }`}
        >
          <div className="relative">
            <Avatar className="w-12 h-12">
              <AvatarImage src={conversation.other_user.avatar_url || ''} />
              <AvatarFallback>
                <User className="w-6 h-6" />
              </AvatarFallback>
            </Avatar>
            {conversation.unread_count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                {conversation.unread_count}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="font-semibold truncate">
                {conversation.other_user.display_name || conversation.other_user.username}
              </span>
              {conversation.last_message && (
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(conversation.last_message.created_at), { addSuffix: false })}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">
              @{conversation.other_user.username}
            </p>
            {conversation.last_message && (
              <p className="text-sm text-muted-foreground truncate mt-0.5">
                {conversation.last_message.content}
              </p>
            )}
          </div>
        </button>
      ))}
    </div>
  );
};

export default ConversationList;
