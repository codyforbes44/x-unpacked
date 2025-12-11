import EnhancedSidebar from '@/components/EnhancedSidebar';
import RightSidebar from '@/components/RightSidebar';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

const Explore = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto flex">
        <EnhancedSidebar />
        
        <main className="flex-1 border-x border-border min-h-screen">
          <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search Holly" 
                className="pl-10 rounded-full bg-muted border-none"
              />
            </div>
          </div>
          
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">Explore</h2>
            <p className="text-muted-foreground">Discover trending topics and posts on Holly.</p>
          </div>
        </main>
        
        <RightSidebar />
      </div>
    </div>
  );
};

export default Explore;
