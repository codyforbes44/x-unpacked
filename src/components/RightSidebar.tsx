import { useState, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import AITrendingTopics from "@/components/AITrendingTopics";
import FollowButton from "@/components/FollowButton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface SuggestedUser {
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_verified: boolean;
  followers_count: number;
}

const RightSidebar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        // Fetch profiles that the current user is not following
        const { data: profiles, error } = await supabase
          .from('profiles')
          .select('user_id, username, display_name, avatar_url, is_verified')
          .limit(10);

        if (error) throw error;

        // Get followers count for each profile
        const enrichedProfiles = await Promise.all(
          (profiles || []).map(async (profile) => {
            // Exclude current user
            if (user && profile.user_id === user.id) return null;

            const { count } = await supabase
              .from('follows')
              .select('*', { count: 'exact', head: true })
              .eq('following_id', profile.user_id);

            // Check if current user follows this profile
            let isFollowing = false;
            if (user) {
              const { data: followData } = await supabase
                .from('follows')
                .select('id')
                .eq('follower_id', user.id)
                .eq('following_id', profile.user_id)
                .maybeSingle();
              isFollowing = !!followData;
            }

            // Skip if already following
            if (isFollowing) return null;

            return {
              ...profile,
              is_verified: profile.is_verified || false,
              followers_count: count || 0,
            };
          })
        );

        // Filter nulls, sort by followers count, take top 3
        const sortedSuggestions = enrichedProfiles
          .filter((p): p is SuggestedUser => p !== null)
          .sort((a, b) => b.followers_count - a.followers_count)
          .slice(0, 3);

        setSuggestions(sortedSuggestions);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleUserClick = (userId: string) => {
    navigate(`/profile/${userId}`);
  };

  return (
    <aside className="sticky top-0 h-screen px-4 xl:px-6 py-2 overflow-y-auto hidden lg:block">
      {/* Search */}
      <div className="sticky top-0 pt-1 pb-3 bg-background">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="w-full bg-secondary rounded-full py-3 pl-12 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:bg-background"
          />
        </form>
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

      {/* AI Trends */}
      <div className="mb-4">
        <AITrendingTopics />
      </div>

      {/* Who to Follow */}
      <div className="bg-secondary rounded-2xl overflow-hidden">
        <h2 className="text-xl font-bold px-4 pt-3 pb-2">Who to follow</h2>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : suggestions.length === 0 ? (
          <div className="px-4 py-6 text-center text-muted-foreground text-sm">
            No suggestions available
          </div>
        ) : (
          suggestions.map((profile) => (
            <div
              key={profile.user_id}
              className="px-4 py-3 hover:bg-muted/50 cursor-pointer flex items-center gap-3 transition-colors"
              onClick={() => handleUserClick(profile.user_id)}
            >
              <Avatar className="w-10 h-10 flex-shrink-0">
                <AvatarImage src={profile.avatar_url || ''} />
                <AvatarFallback className="bg-gradient-to-br from-primary/50 to-primary text-primary-foreground font-bold">
                  {(profile.display_name || profile.username).charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold truncate">{profile.display_name || profile.username}</span>
                  {profile.is_verified && (
                    <svg viewBox="0 0 22 22" className="h-5 w-5 fill-primary flex-shrink-0">
                      <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
                    </svg>
                  )}
                </div>
                <p className="text-sm text-muted-foreground truncate">@{profile.username}</p>
              </div>
              <div onClick={(e) => e.stopPropagation()}>
                <FollowButton 
                  userId={profile.user_id}
                  isFollowing={false}
                  className="flex-shrink-0"
                />
              </div>
            </div>
          ))
        )}
        
        {suggestions.length > 0 && (
          <button 
            className="w-full px-4 py-3 text-left text-primary hover:bg-muted/50 transition-colors"
            onClick={() => navigate('/explore')}
          >
            Show more
          </button>
        )}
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
        <p className="mt-2">© 2025 Holly</p>
      </div>
    </aside>
  );
};

export default RightSidebar;
