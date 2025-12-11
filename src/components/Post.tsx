import { useState } from "react";
import { Heart, MessageCircle, Repeat2, Share, MoreHorizontal, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PostData {
  id: string;
  author: {
    name: string;
    handle: string;
    avatar?: string;
    verified?: boolean;
  };
  content: string;
  timestamp: string;
  stats: {
    replies: number;
    reposts: number;
    likes: number;
    views: number;
  };
  image?: string;
}

interface PostProps {
  post: PostData;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
};

const Post = ({ post }: PostProps) => {
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.stats.likes);
  const [repostCount, setRepostCount] = useState(post.stats.reposts);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
  };

  const handleRepost = () => {
    setReposted(!reposted);
    setRepostCount(reposted ? repostCount - 1 : repostCount + 1);
  };

  return (
    <article className="border-b border-x-border p-4 hover-card cursor-pointer animate-fade-in">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/50 to-primary flex-shrink-0 flex items-center justify-center text-primary-foreground font-bold">
          {post.author.name.charAt(0)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-bold hover:underline truncate">{post.author.name}</span>
              {post.author.verified && (
                <svg viewBox="0 0 22 22" className="h-5 w-5 fill-primary flex-shrink-0">
                  <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
                </svg>
              )}
              <span className="text-muted-foreground truncate">@{post.author.handle}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground hover:underline">{post.timestamp}</span>
            </div>
            <button className="p-2 -m-2 rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* Post Content */}
          <p className="mt-1 whitespace-pre-wrap break-words">{post.content}</p>

          {/* Post Image */}
          {post.image && (
            <div className="mt-3 rounded-2xl overflow-hidden border border-x-border">
              <img 
                src={post.image} 
                alt="" 
                className="w-full h-auto max-h-[510px] object-cover"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-3 max-w-md -ml-2">
            {/* Reply */}
            <button className="group flex items-center gap-1">
              <div className="p-2 rounded-full group-hover:bg-primary/10 text-muted-foreground group-hover:text-primary transition-colors">
                <MessageCircle className="h-5 w-5" />
              </div>
              <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
                {formatNumber(post.stats.replies)}
              </span>
            </button>

            {/* Repost */}
            <button 
              className="group flex items-center gap-1"
              onClick={handleRepost}
            >
              <div className={cn(
                "p-2 rounded-full transition-colors",
                reposted 
                  ? "text-x-green" 
                  : "text-muted-foreground group-hover:bg-x-green/10 group-hover:text-x-green"
              )}>
                <Repeat2 className="h-5 w-5" />
              </div>
              <span className={cn(
                "text-sm transition-colors",
                reposted 
                  ? "text-x-green" 
                  : "text-muted-foreground group-hover:text-x-green"
              )}>
                {formatNumber(repostCount)}
              </span>
            </button>

            {/* Like */}
            <button 
              className="group flex items-center gap-1"
              onClick={handleLike}
            >
              <div className={cn(
                "p-2 rounded-full transition-colors",
                liked 
                  ? "text-x-pink animate-heart-pop" 
                  : "text-muted-foreground group-hover:bg-x-pink/10 group-hover:text-x-pink"
              )}>
                <Heart className={cn("h-5 w-5", liked && "fill-current")} />
              </div>
              <span className={cn(
                "text-sm transition-colors",
                liked 
                  ? "text-x-pink" 
                  : "text-muted-foreground group-hover:text-x-pink"
              )}>
                {formatNumber(likeCount)}
              </span>
            </button>

            {/* Bookmark & Share */}
            <div className="flex items-center">
              <button 
                className="group p-2 rounded-full hover:bg-primary/10"
                onClick={() => setBookmarked(!bookmarked)}
              >
                <Bookmark className={cn(
                  "h-5 w-5 transition-colors",
                  bookmarked 
                    ? "fill-primary text-primary" 
                    : "text-muted-foreground group-hover:text-primary"
                )} />
              </button>
              <button className="group p-2 rounded-full hover:bg-primary/10">
                <Share className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default Post;
