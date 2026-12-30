import { Link } from "react-router-dom";
import { ArrowLeft, Users, Target, Heart, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import authHeroImage from "@/assets/auth-hero.jpg";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const AboutUs = () => {
  const values = [
    {
      icon: Users,
      title: "Community First",
      description: "We believe in building a community of entertainment lovers who share their passion for great content.",
    },
    {
      icon: Target,
      title: "Quality Content",
      description: "We curate the best movies and TV shows from around the world to bring you exceptional entertainment.",
    },
    {
      icon: Heart,
      title: "User Experience",
      description: "Your viewing experience is our top priority. We constantly improve our platform based on your feedback.",
    },
    {
      icon: Award,
      title: "Innovation",
      description: "We leverage cutting-edge technology to deliver seamless streaming across all your devices.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="About Boxflix — Our Story & Mission"
        description="Discover the story behind Boxflix and our mission to revolutionize streaming entertainment for movie and TV fans worldwide."
        path="/about"
      />
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <div className="absolute inset-0">
          <img
            src={authHeroImage}
            alt="About Boxflix"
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
          
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-16">About Us</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
            Discover the story behind Boxflix and our mission to revolutionize entertainment.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Mission */}
        <section className="mb-16">
          <h2 className="text-2xl font-display font-semibold mb-4">Our Mission</h2>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">
            At Boxflix, we're passionate about bringing the world's best entertainment directly to you. 
            Founded with the vision of making quality content accessible to everyone, we've grown into 
            a platform that serves millions of viewers worldwide. Our mission is simple: to provide 
            an unparalleled streaming experience with a vast library of movies, TV shows, and exclusive content.
          </p>
        </section>

        {/* Values */}
        <section className="mb-16">
          <h2 className="text-2xl font-display font-semibold mb-8">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <div key={value.title} className="glass rounded-xl p-6">
                <value.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Story */}
        <section className="mb-16">
          <h2 className="text-2xl font-display font-semibold mb-4">Our Story</h2>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">
            What started as a small project has evolved into a comprehensive streaming platform. 
            We've partnered with studios and content creators globally to bring you diverse 
            entertainment options. From blockbuster movies to binge-worthy series, from timeless 
            classics to the latest releases, Boxflix has something for everyone.
          </p>
        </section>

        {/* Developer Credit */}
        <section>
          <h2 className="text-2xl font-display font-semibold mb-4">Built by Naga Byte</h2>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">
            Boxflix is proudly developed by{" "}
            <a 
              href="https://nagabyte.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              Naga Byte
            </a>
            , a technology company dedicated to creating innovative digital solutions. 
            Our team of skilled developers and designers work tirelessly to deliver 
            a seamless streaming experience that you can enjoy on any device.
          </p>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default AboutUs;
