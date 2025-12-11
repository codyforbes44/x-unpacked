import { useState } from "react";
import ComposePost from "./ComposePost";
import Post, { PostData } from "./Post";

const initialPosts: PostData[] = [
  {
    id: "1",
    author: {
      name: "Elon Musk",
      handle: "elonmusk",
      verified: true,
    },
    content: "The future of social media is here. Welcome to the everything app.",
    timestamp: "2h",
    stats: {
      replies: 12400,
      reposts: 8500,
      likes: 124000,
      views: 2400000,
    },
  },
  {
    id: "2",
    author: {
      name: "NASA",
      handle: "NASA",
      verified: true,
    },
    content: "🚀 Artemis II is getting closer to launch!\n\nOur astronauts are training for humanity's return to the Moon. This historic mission will send four astronauts around the Moon and back.",
    timestamp: "4h",
    stats: {
      replies: 2100,
      reposts: 5600,
      likes: 42000,
      views: 890000,
    },
  },
  {
    id: "3",
    author: {
      name: "Tech Insider",
      handle: "techinsider",
      verified: true,
    },
    content: "AI is transforming every industry.\n\nFrom healthcare to finance, companies are racing to implement AI solutions. What do you think the next big breakthrough will be?",
    timestamp: "6h",
    stats: {
      replies: 890,
      reposts: 1200,
      likes: 8900,
      views: 156000,
    },
  },
  {
    id: "4",
    author: {
      name: "Design Daily",
      handle: "designdaily",
      verified: false,
    },
    content: "Minimalism isn't about having less. It's about making room for more of what matters.\n\n✨ Clean interfaces\n✨ Intentional whitespace\n✨ Purposeful design",
    timestamp: "8h",
    stats: {
      replies: 234,
      reposts: 890,
      likes: 4500,
      views: 67000,
    },
  },
  {
    id: "5",
    author: {
      name: "World News",
      handle: "worldnews",
      verified: true,
    },
    content: "Breaking: Global leaders gather for climate summit.\n\nDiscussions focus on renewable energy targets and carbon reduction commitments for 2030.",
    timestamp: "10h",
    stats: {
      replies: 4500,
      reposts: 3200,
      likes: 15000,
      views: 450000,
    },
  },
];

const Feed = () => {
  const [posts, setPosts] = useState<PostData[]>(initialPosts);
  const [activeTab, setActiveTab] = useState<"for-you" | "following">("for-you");

  const handlePost = (content: string) => {
    const newPost: PostData = {
      id: Date.now().toString(),
      author: {
        name: "User",
        handle: "username",
        verified: false,
      },
      content,
      timestamp: "now",
      stats: {
        replies: 0,
        reposts: 0,
        likes: 0,
        views: 0,
      },
    };
    setPosts([newPost, ...posts]);
  };

  return (
    <main className="min-h-screen border-x border-x-border">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-x-border">
        <h1 className="px-4 py-3 text-xl font-bold">Home</h1>
        
        {/* Tabs */}
        <div className="flex">
          <button
            onClick={() => setActiveTab("for-you")}
            className={`flex-1 py-4 font-medium hover-card relative ${
              activeTab === "for-you" ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            For you
            {activeTab === "for-you" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className={`flex-1 py-4 font-medium hover-card relative ${
              activeTab === "following" ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            Following
            {activeTab === "following" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
        </div>
      </header>

      {/* Compose */}
      <ComposePost onPost={handlePost} />

      {/* Posts */}
      <div>
        {posts.map((post) => (
          <Post key={post.id} post={post} />
        ))}
      </div>
    </main>
  );
};

export default Feed;
