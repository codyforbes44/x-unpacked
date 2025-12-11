import { Search, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const trends = [
  { category: "Technology · Trending", title: "Artificial Intelligence", posts: "124K" },
  { category: "Sports · Trending", title: "#WorldCup", posts: "89.2K" },
  { category: "Business · Trending", title: "Stock Market", posts: "45.1K" },
  { category: "Entertainment · Trending", title: "#NewRelease", posts: "32.8K" },
  { category: "Trending in Tech", title: "React 19", posts: "18.4K" },
];

const whoToFollow = [
  { name: "OpenAI", handle: "OpenAI", verified: true },
  { name: "Vercel", handle: "vercel", verified: true },
  { name: "Tailwind CSS", handle: "tailwindcss", verified: true },
];

const RightSidebar = () => {
  return (
    <aside className="fixed right-0 top-0 h-screen w-[350px] px-6 py-2 overflow-y-auto">
      {/* Search */}
      <div className="sticky top-0 pt-1 pb-3 bg-background">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search"
            className="w-full bg-secondary rounded-full py-3 pl-12 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:bg-background"
          />
        </div>
      </div>

      {/* Premium Card */}
      <div className="bg-secondary rounded-2xl p-4 mb-4">
        <h2 className="text-xl font-bold mb-1">Subscribe to Premium</h2>
        <p className="text-sm text-muted-foreground mb-3">
          Subscribe to unlock new features and if eligible, receive a share of revenue.
        </p>
        <Button className="rounded-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
          Subscribe
        </Button>
      </div>

      {/* Trends */}
      <div className="bg-secondary rounded-2xl mb-4 overflow-hidden">
        <h2 className="text-xl font-bold px-4 pt-3 pb-2">What's happening</h2>
        
        {trends.map((trend, i) => (
          <div
            key={i}
            className="px-4 py-3 hover-card cursor-pointer flex items-start justify-between"
          >
            <div>
              <p className="text-xs text-muted-foreground">{trend.category}</p>
              <p className="font-bold">{trend.title}</p>
              <p className="text-xs text-muted-foreground">{trend.posts} posts</p>
            </div>
            <button className="p-1 rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary -mt-1">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        ))}
        
        <button className="w-full px-4 py-3 text-left text-primary hover-card">
          Show more
        </button>
      </div>

      {/* Who to Follow */}
      <div className="bg-secondary rounded-2xl overflow-hidden">
        <h2 className="text-xl font-bold px-4 pt-3 pb-2">Who to follow</h2>
        
        {whoToFollow.map((user, i) => (
          <div
            key={i}
            className="px-4 py-3 hover-card cursor-pointer flex items-center gap-3"
          >
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/50 to-primary flex items-center justify-center text-primary-foreground font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-bold truncate">{user.name}</span>
                {user.verified && (
                  <svg viewBox="0 0 22 22" className="h-5 w-5 fill-primary flex-shrink-0">
                    <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
                  </svg>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate">@{user.handle}</p>
            </div>
            <Button 
              variant="outline" 
              className="rounded-full font-bold border-foreground text-foreground hover:bg-foreground hover:text-background"
            >
              Follow
            </Button>
          </div>
        ))}
        
        <button className="w-full px-4 py-3 text-left text-primary hover-card">
          Show more
        </button>
      </div>

      {/* Footer Links */}
      <div className="px-4 py-4 text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Cookie Policy</a>
          <a href="#" className="hover:underline">Accessibility</a>
          <a href="#" className="hover:underline">Ads info</a>
          <a href="#" className="hover:underline">More</a>
        </div>
        <p className="mt-2">© 2024 X Corp.</p>
      </div>
    </aside>
  );
};

export default RightSidebar;
