import ResponsiveLayout from "@/components/layout/ResponsiveLayout";
import EnhancedFeed from "@/components/EnhancedFeed";
import SEOHead from "@/components/SEOHead";

const Index = () => {
  return (
    <>
      <SEOHead 
        title="Holly - A More Engaging Social Experience"
        description="Holly is a social platform designed for deeper connections and more meaningful interactions. Share your thoughts, react with nuanced emotions, and join the conversation."
        url="https://holly.social"
      />
      <ResponsiveLayout>
        <EnhancedFeed />
      </ResponsiveLayout>
    </>
  );
};

export default Index;
