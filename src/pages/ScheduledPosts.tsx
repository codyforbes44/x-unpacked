import { useState } from 'react';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import { useScheduledPosts, ScheduledPost } from '@/hooks/useScheduledPosts';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Trash2, Edit2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const ScheduledPosts = () => {
  const { scheduledPosts, loading, deleteScheduledPost } = useScheduledPosts();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const pendingPosts = scheduledPosts.filter(p => p.status === 'pending');
  const publishedPosts = scheduledPosts.filter(p => p.status === 'published');
  const failedPosts = scheduledPosts.filter(p => p.status === 'failed');

  const handleDelete = async () => {
    if (deleteId) {
      await deleteScheduledPost(deleteId);
      setDeleteId(null);
    }
  };

  const ScheduledPostCard = ({ post }: { post: ScheduledPost }) => (
    <div className="border border-border rounded-xl p-4 hover:bg-muted/30 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm line-clamp-3">{post.content}</p>
          {post.image_url && (
            <img 
              src={post.image_url} 
              alt="Scheduled post" 
              className="mt-2 rounded-lg max-h-32 object-cover"
            />
          )}
        </div>
        
        {post.status === 'pending' && (
          <div className="flex gap-1 shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-destructive"
              onClick={() => setDeleteId(post.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{format(new Date(post.scheduled_for), 'MMM d, yyyy')}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          <span>{format(new Date(post.scheduled_for), 'h:mm a')}</span>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs ${
          post.status === 'pending' ? 'bg-yellow-500/10 text-yellow-600' :
          post.status === 'published' ? 'bg-green-500/10 text-green-600' :
          'bg-red-500/10 text-red-600'
        }`}>
          {post.status}
        </span>
      </div>
    </div>
  );

  return (
    <ResponsiveLayout title="Scheduled Posts" showBackButton>
      <div className="p-4 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : scheduledPosts.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg">No scheduled posts</h3>
            <p className="text-muted-foreground mt-1">
              Schedule posts to be published automatically
            </p>
          </div>
        ) : (
          <>
            {pendingPosts.length > 0 && (
              <section>
                <h2 className="font-semibold mb-3">Upcoming ({pendingPosts.length})</h2>
                <div className="space-y-3">
                  {pendingPosts.map(post => (
                    <ScheduledPostCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            )}

            {publishedPosts.length > 0 && (
              <section>
                <h2 className="font-semibold mb-3 text-muted-foreground">Published ({publishedPosts.length})</h2>
                <div className="space-y-3">
                  {publishedPosts.map(post => (
                    <ScheduledPostCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            )}

            {failedPosts.length > 0 && (
              <section>
                <h2 className="font-semibold mb-3 text-destructive">Failed ({failedPosts.length})</h2>
                <div className="space-y-3">
                  {failedPosts.map(post => (
                    <ScheduledPostCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete scheduled post?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The post will not be published.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ResponsiveLayout>
  );
};

export default ScheduledPosts;
