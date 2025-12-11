import { Helmet } from "react-helmet";
import ResponsiveLayout from "@/components/layout/ResponsiveLayout";
import EnhancedFeed from "@/components/EnhancedFeed";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Holly - A More Engaging Social Experience</title>
        <meta name="description" content="Holly is a social platform designed for deeper connections and more meaningful interactions. Share your thoughts, react with nuanced emotions, and join the conversation." />
      </Helmet>
      <ResponsiveLayout>
        <EnhancedFeed />
      </ResponsiveLayout>
    </>
  );
};

export default Index;
