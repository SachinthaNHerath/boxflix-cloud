import { Link } from "react-router-dom";
import { ArrowLeft, Download, Mail, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import authHeroImage from "@/assets/auth-hero.jpg";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const Press = () => {
  const pressReleases = [
    {
      date: "January 15, 2026",
      title: "Boxflix Reaches 50 Million Subscribers Worldwide",
      excerpt: "Streaming platform celebrates milestone with exclusive content announcements.",
    },
    {
      date: "December 10, 2025",
      title: "Boxflix Partners with Major Studios for Exclusive Content",
      excerpt: "New partnership brings hundreds of titles to the platform.",
    },
    {
      date: "November 5, 2025",
      title: "Boxflix Launches in 15 New Countries",
      excerpt: "Global expansion continues with availability in Asia and Europe.",
    },
    {
      date: "October 1, 2025",
      title: "Boxflix Introduces 4K HDR Streaming",
      excerpt: "Enhanced video quality now available for premium subscribers.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Press — Boxflix News & Media Resources"
        description="Latest news and press releases from Boxflix. Media inquiries, press kit, and brand resources."
        path="/press"
      />
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <div className="absolute inset-0">
          <img
            src={authHeroImage}
            alt="Boxflix Press"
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
          
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-16">Press</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
            Latest news and updates from Boxflix.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Media Contact */}
        <section className="mb-16">
          <div className="glass rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-display font-semibold mb-2">Media Contact</h2>
              <p className="text-muted-foreground">
                For press inquiries, please contact our media relations team.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" className="gap-2">
                <Mail className="w-4 h-4" />
                press@boxflix.com
              </Button>
              <Button className="gap-2">
                <Download className="w-4 h-4" />
                Press Kit
              </Button>
            </div>
          </div>
        </section>

        {/* Press Releases */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-8">Press Releases</h2>
          <div className="space-y-6">
            {pressReleases.map((release) => (
              <article 
                key={release.title}
                className="glass rounded-xl p-6 hover:bg-secondary/20 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="w-4 h-4" />
                  {release.date}
                </div>
                <h3 className="text-lg font-semibold mb-2">{release.title}</h3>
                <p className="text-muted-foreground">{release.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Press;
