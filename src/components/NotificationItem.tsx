import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, UserPlus, AtSign, User, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Notification } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

const NotificationItem = ({ notification, onMarkAsRead, onDelete }: NotificationItemProps) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'reaction':
        return <Heart className="w-4 h-4 text-red-500" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-green-500" />;
      case 'mention':
        return <AtSign className="w-4 h-4 text-purple-500" />;
      default:
        return null;
    }
  };

  const getMessage = () => {
    const actorName = notification.actor?.display_name || notification.actor?.username || 'Someone';
    switch (notification.type) {
      case 'reaction':
        return `${actorName} liked your post`;
      case 'comment':
        return `${actorName} commented on your post`;
      case 'follow':
        return `${actorName} started following you`;
      case 'mention':
        return `${actorName} mentioned you`;
      default:
        return 'New notification';
    }
  };

  const handleClick = () => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }
  };

  const getLink = () => {
    if (notification.type === 'follow' && notification.actor_id) {
      return `/profile/${notification.actor_id}`;
    }
    if (notification.post_id) {
      return `/`;
    }
    return '#';
  };

  return (
    <div 
      className={`flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors border-b border-border ${
        !notification.read ? 'bg-primary/5' : ''
      }`}
    >
      <div className="flex-shrink-0 mt-1">
        {getIcon()}
      </div>

      <Link 
        to={getLink()} 
        className="flex-1 min-w-0"
        onClick={handleClick}
      >
        <div className="flex items-center gap-2">
          <Avatar className="w-8 h-8">
            <AvatarImage src={notification.actor?.avatar_url || ''} />
            <AvatarFallback>
              <User className="w-4 h-4" />
            </AvatarFallback>
          </Avatar>
          <span className="text-sm">
            <span className="font-semibold">{getMessage()}</span>
          </span>
        </div>

        {notification.post?.content && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {notification.post.content}
          </p>
        )}

        <p className="text-xs text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
        </p>
      </Link>

      <Button
        variant="ghost"
        size="icon"
        className="flex-shrink-0 h-8 w-8"
        onClick={() => onDelete(notification.id)}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default NotificationItem;
