import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import { Bell } from 'lucide-react';

const Notifications = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto flex">
        <EnhancedSidebar />
        
        <main className="flex-1 border-x border-border min-h-screen max-w-2xl">
          <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
            <h1 className="text-xl font-bold">Notifications</h1>
          </div>
          
          <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
            <Bell className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">Nothing to see here — yet</h2>
            <p className="text-muted-foreground">When someone interacts with your posts, you'll see it here.</p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Notifications;
