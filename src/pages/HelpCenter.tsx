import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, PlayCircle, CreditCard, User, Settings, Monitor, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import authHeroImage from "@/assets/auth-hero.jpg";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const HelpCenter = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    {
      icon: PlayCircle,
      title: "Getting Started",
      description: "Learn how to set up your account and start streaming.",
      articles: 12,
    },
    {
      icon: CreditCard,
      title: "Billing & Payments",
      description: "Manage your subscription and payment methods.",
      articles: 8,
    },
    {
      icon: User,
      title: "Account Settings",
      description: "Update your profile, password, and preferences.",
      articles: 15,
    },
    {
      icon: Monitor,
      title: "Streaming Issues",
      description: "Troubleshoot playback and quality problems.",
      articles: 20,
    },
    {
      icon: Settings,
      title: "Device Support",
      description: "Set up Boxflix on your TV, phone, or computer.",
      articles: 18,
    },
    {
      icon: HelpCircle,
      title: "General Questions",
      description: "Find answers to common questions.",
      articles: 25,
    },
  ];

  const popularArticles = [
    "How to reset your password",
    "Cancel or change your subscription",
    "Fix video playback issues",
    "Download shows for offline viewing",
    "Set up parental controls",
    "Connect to your smart TV",
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Help Center — Boxflix Support & Guides"
        description="Find answers fast. Browse Boxflix help articles on getting started, billing, account settings, playback, and more."
        path="/help"
      />
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <div className="absolute inset-0">
          <img
            src={authHeroImage}
            alt="Help Center"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center">
          <Link to="/" className="absolute top-8 left-4">
            <Button variant="ghost" size="icon" className="glass">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-16">Help Center</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
            Find answers, tutorials, and support for all your questions.
          </p>

          {/* Search */}
          <div className="relative mt-8 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for help..."
              className="pl-12 h-12 text-lg"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Categories */}
        <section className="mb-16">
          <h2 className="text-2xl font-display font-semibold mb-8">Browse by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div 
                key={category.title}
                className="glass rounded-xl p-6 hover:bg-secondary/20 transition-colors cursor-pointer"
              >
                <category.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">{category.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{category.description}</p>
                <span className="text-xs text-primary">{category.articles} articles</span>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Articles */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-8">Popular Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {popularArticles.map((article) => (
              <div 
                key={article}
                className="glass rounded-lg p-4 flex items-center gap-3 hover:bg-secondary/20 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-5 h-5 text-primary flex-shrink-0" />
                <span>{article}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Support */}
        <section className="mt-16">
          <div className="glass rounded-xl p-8 text-center">
            <h2 className="text-xl font-display font-semibold mb-2">Still need help?</h2>
            <p className="text-muted-foreground mb-4">
              Our support team is available 24/7 to assist you.
            </p>
            <Link to="/contact">
              <Button>Contact Support</Button>
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default HelpCenter;
