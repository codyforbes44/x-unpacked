import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import { useNotifications } from '@/hooks/useNotifications';
import NotificationItem from '@/components/NotificationItem';
import { Bell, Loader2, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Notifications = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { notifications, loading, markAllAsRead, markAsRead, deleteNotification, unreadCount } = useNotifications();

  // Show sign-in prompt for visitors
  if (!authLoading && !user) {
    return (
      <>
        <SEOHead 
          title="Notifications - Holly"
          description="Stay updated with notifications on Holly."
          noindex
        />
        <ResponsiveLayout title="Notifications">
          <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
            <Bell className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">Stay in the loop</h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xs mb-4">
              Sign in to see when others interact with your posts.
            </p>
            <Button onClick={() => navigate('/auth')} className="rounded-full">
              Sign in
            </Button>
          </div>
        </ResponsiveLayout>
      </>
    );
  }

  if (authLoading || loading) {
    return (
      <ResponsiveLayout title="Notifications">
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

  const MarkAllReadButton = unreadCount > 0 ? (
    <Button
      variant="ghost"
      size="icon"
      className="w-10 h-10 rounded-full"
      onClick={markAllAsRead}
    >
      <CheckCheck className="w-5 h-5" />
    </Button>
  ) : undefined;

  return (
    <ResponsiveLayout 
      title="Notifications"
      headerRightAction={MarkAllReadButton}
    >
      {/* Desktop Header */}
      <div className="hidden md:flex sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border items-center justify-between">
        <h1 className="text-xl font-bold">Notifications</h1>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllAsRead}>
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
          <Bell className="w-12 h-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">Nothing to see here — yet</h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            When someone interacts with your posts, you'll see it here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {notifications.map((notification) => (
            <NotificationItem 
              key={notification.id} 
              notification={notification}
              onMarkAsRead={markAsRead}
              onDelete={deleteNotification}
            />
          ))}
        </div>
      )}
    </ResponsiveLayout>
  );
};

export default Notifications;
