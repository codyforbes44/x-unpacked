import Sidebar from "@/components/Sidebar";
import Feed from "@/components/Feed";
import RightSidebar from "@/components/RightSidebar";
import { Helmet } from "react-helmet";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Home / X</title>
        <meta name="description" content="See what's happening in the world right now." />
      </Helmet>
      
      <div className="min-h-screen bg-background">
        <div className="flex justify-center">
          {/* Left Sidebar */}
          <div className="w-[275px] hidden lg:block" />
          <Sidebar />

          {/* Main Feed */}
          <div className="w-full max-w-[600px]">
            <Feed />
          </div>

          {/* Right Sidebar */}
          <div className="w-[350px] hidden xl:block" />
          <RightSidebar />
        </div>
      </div>
    </>
  );
};

export default Index;
