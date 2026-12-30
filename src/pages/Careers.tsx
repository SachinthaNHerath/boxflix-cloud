import { Link } from "react-router-dom";
import { ArrowLeft, Briefcase, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import authHeroImage from "@/assets/auth-hero.jpg";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const Careers = () => {
  const openPositions = [
    {
      title: "Senior Frontend Developer",
      department: "Engineering",
      location: "Remote",
      type: "Full-time",
    },
    {
      title: "Content Acquisition Manager",
      department: "Content",
      location: "Los Angeles, CA",
      type: "Full-time",
    },
    {
      title: "UX Designer",
      department: "Design",
      location: "Remote",
      type: "Full-time",
    },
    {
      title: "Data Scientist",
      department: "Analytics",
      location: "New York, NY",
      type: "Full-time",
    },
    {
      title: "Customer Support Specialist",
      department: "Support",
      location: "Remote",
      type: "Part-time",
    },
  ];

  const benefits = [
    "Competitive salary and equity",
    "Flexible remote work options",
    "Health, dental, and vision insurance",
    "Unlimited PTO policy",
    "Learning and development budget",
    "Free Boxflix subscription",
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Careers at Boxflix — Join Our Team"
        description="Explore open roles at Boxflix in engineering, design, content, and more. Build the future of streaming with us."
        path="/careers"
      />
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <div className="absolute inset-0">
          <img
            src={authHeroImage}
            alt="Careers at Naga Byte"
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
          
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-16">Careers</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
            Join our team and help shape the future of entertainment.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Why Join */}
        <section className="mb-16">
          <h2 className="text-2xl font-display font-semibold mb-4">Why Join Naga Byte?</h2>
          <p className="text-muted-foreground leading-relaxed max-w-3xl mb-8">
            At Naga Byte, we're not just building a streaming platform – we're creating the future 
            of entertainment. Join a team of passionate innovators who are dedicated to delivering 
            the best viewing experience to millions of users worldwide.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Open Positions */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-8">Open Positions</h2>
          <div className="space-y-4">
            {openPositions.map((position) => (
              <div 
                key={position.title}
                className="glass rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-secondary/20 transition-colors cursor-pointer"
              >
                <div>
                  <h3 className="font-semibold text-lg">{position.title}</h3>
                  <p className="text-sm text-muted-foreground">{position.department}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {position.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {position.type}
                  </span>
                  <Button size="sm">Apply Now</Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Careers;
