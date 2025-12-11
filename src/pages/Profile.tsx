import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import { User, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Profile = () => {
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
            <h1 className="text-xl font-bold">Profile</h1>
          </div>
          
          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-primary/30 to-primary/10" />
          
          {/* Profile Info */}
          <div className="px-4 pb-4">
            <div className="flex justify-between items-start -mt-12">
              <div className="w-24 h-24 rounded-full bg-primary/20 border-4 border-background flex items-center justify-center">
                <User className="w-12 h-12 text-primary" />
              </div>
              <Button variant="outline" className="mt-14 rounded-full">
                Edit profile
              </Button>
            </div>
            
            <div className="mt-4">
              <h2 className="text-xl font-bold">{user?.user_metadata?.display_name || 'Your Name'}</h2>
              <p className="text-muted-foreground">@{user?.user_metadata?.username || 'username'}</p>
              
              <p className="mt-3 text-foreground">Your bio goes here. Tell the world about yourself!</p>
              
              <div className="flex items-center gap-2 mt-3 text-muted-foreground text-sm">
                <Calendar className="w-4 h-4" />
                <span>Joined {new Date(user?.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              </div>
              
              <div className="flex gap-4 mt-3 text-sm">
                <span><strong className="text-foreground">0</strong> <span className="text-muted-foreground">Following</span></span>
                <span><strong className="text-foreground">0</strong> <span className="text-muted-foreground">Followers</span></span>
              </div>
            </div>
          </div>
          
          {/* Tabs placeholder */}
          <div className="border-b border-border">
            <div className="flex">
              <button className="flex-1 py-4 text-center font-bold border-b-2 border-primary text-foreground">Posts</button>
              <button className="flex-1 py-4 text-center text-muted-foreground hover:bg-muted/50">Replies</button>
              <button className="flex-1 py-4 text-center text-muted-foreground hover:bg-muted/50">Likes</button>
            </div>
          </div>
          
          <div className="p-6 text-center text-muted-foreground">
            <p>Your posts will appear here.</p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
