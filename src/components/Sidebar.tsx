import { Home, Search, Bell, Mail, Bookmark, User, MoreHorizontal, Feather } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { icon: Home, label: "Home", active: true },
  { icon: Search, label: "Explore" },
  { icon: Bell, label: "Notifications" },
  { icon: Mail, label: "Messages" },
  { icon: Bookmark, label: "Bookmarks" },
  { icon: User, label: "Profile" },
  { icon: MoreHorizontal, label: "More" },
];

const Sidebar = () => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-[275px] border-r border-x-border px-3 py-2 flex flex-col">
      {/* Logo */}
      <div className="p-3 mb-1">
        <svg viewBox="0 0 24 24" className="h-8 w-8 fill-foreground">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-5 px-4 py-3 rounded-full hover-card text-xl ${
              item.active ? "font-bold" : "font-normal"
            }`}
          >
            <item.icon className={`h-7 w-7 ${item.active ? "stroke-[2.5]" : ""}`} />
            <span className="hidden xl:inline">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Post Button */}
      <Button 
        className="mt-4 w-full h-[52px] rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg glow-blue"
      >
        <span className="hidden xl:inline">Post</span>
        <Feather className="h-6 w-6 xl:hidden" />
      </Button>

      {/* Profile Section */}
      <div className="mt-auto mb-3 hover-card rounded-full p-3 flex items-center gap-3 cursor-pointer">
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
          <User className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex-1 hidden xl:block">
          <p className="font-bold text-sm leading-tight">User</p>
          <p className="text-muted-foreground text-sm">@username</p>
        </div>
        <MoreHorizontal className="h-5 w-5 hidden xl:block" />
      </div>
    </aside>
  );
};

export default Sidebar;
