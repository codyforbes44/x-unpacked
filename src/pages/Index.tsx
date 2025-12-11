import { Helmet } from "react-helmet";
import EnhancedSidebar from "@/components/EnhancedSidebar";
import EnhancedFeed from "@/components/EnhancedFeed";
import RightSidebar from "@/components/RightSidebar";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Holly - A More Engaging Social Experience</title>
        <meta name="description" content="Holly is a social platform designed for deeper connections and more meaningful interactions. Share your thoughts, react with nuanced emotions, and join the conversation." />
      </Helmet>
      <div className="min-h-screen bg-background text-foreground">
        <div className="max-w-7xl mx-auto flex">
          {/* Left Sidebar */}
          <div className="w-20 xl:w-72 flex-shrink-0">
            <EnhancedSidebar />
          </div>
          
          {/* Main Feed */}
          <div className="flex-1 max-w-[600px]">
            <EnhancedFeed />
          </div>
          
          {/* Right Sidebar */}
          <div className="hidden lg:block w-80 flex-shrink-0 pl-8">
            <RightSidebar />
          </div>
        </div>
      </div>
    </>
  );
};

export default Index;
