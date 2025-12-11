import { Link } from 'react-router-dom';
import SEOHead from '@/components/SEOHead';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Users, Sparkles, Shield, Zap } from 'lucide-react';

const About = () => {
  const features = [
    {
      icon: Heart,
      title: 'Nuanced Reactions',
      description: 'Express yourself with 5 unique reactions: love, funny, insightful, fire, and sad.',
    },
    {
      icon: MessageCircle,
      title: 'Meaningful Conversations',
      description: 'Engage in threaded discussions that keep context and depth.',
    },
    {
      icon: Users,
      title: 'Community First',
      description: 'Connect with people who share your interests and values.',
    },
    {
      icon: Sparkles,
      title: 'AI-Powered Features',
      description: 'Smart compose assistance, content summarization, and translation.',
    },
    {
      icon: Shield,
      title: 'Safe Environment',
      description: 'AI moderation keeps conversations healthy and respectful.',
    },
    {
      icon: Zap,
      title: 'Real-time Updates',
      description: 'Stay connected with instant notifications and live feeds.',
    },
  ];

  return (
    <>
      <SEOHead 
        title="About Holly - A New Kind of Social Platform"
        description="Holly is built for deeper connections and meaningful interactions. Learn about our mission to create a more engaging social experience."
        url="https://holly.social/about"
      />
      <ResponsiveLayout title="About" showRightSidebar={false}>
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Hero Section */}
          <header className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Welcome to Holly
            </h1>
            <p className="text-xl text-muted-foreground">
              A social platform designed for deeper connections and more meaningful interactions.
            </p>
          </header>

          {/* Mission */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              Social media should bring people together, not divide them. Holly is built on the belief 
              that online interactions can be just as meaningful as face-to-face conversations. We've 
              created a space where nuanced expression, thoughtful discussion, and genuine connection 
              are the norm, not the exception.
            </p>
          </section>

          {/* Features Grid */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6">What Makes Holly Different</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {features.map((feature) => (
                <article key={feature.title} className="p-4 rounded-xl border border-border bg-card">
                  <feature.icon className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="text-center py-8 px-6 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
            <h2 className="text-2xl font-semibold mb-3">Ready to Join?</h2>
            <p className="text-muted-foreground mb-6">
              Start sharing your thoughts and connecting with others today.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button asChild size="lg">
                <Link to="/auth?mode=signup">Create Account</Link>
              </Button>
              <Button variant="outline" asChild size="lg">
                <Link to="/explore">Explore Holly</Link>
              </Button>
            </div>
          </section>

          {/* JSON-LD */}
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Holly",
              "url": "https://holly.social",
              "description": "A social platform for deeper connections and meaningful interactions",
              "sameAs": []
            })}
          </script>
        </div>
      </ResponsiveLayout>
    </>
  );
};

export default About;
