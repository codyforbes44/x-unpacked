import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import { Bookmark } from 'lucide-react';

const Bookmarks = () => {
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
            <h1 className="text-xl font-bold">Bookmarks</h1>
          </div>
          
          <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
            <Bookmark className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">Save posts for later</h2>
            <p className="text-muted-foreground">Bookmark posts to easily find them again.</p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Bookmarks;
