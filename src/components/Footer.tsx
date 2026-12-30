import { Link } from "react-router-dom";
import boxflixLogo from "@/assets/boxflix-logo.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const companyLinks = [
    { label: "About Us", to: "/about" },
    { label: "Careers", to: "/careers" },
    { label: "Press", to: "/press" },
    { label: "Contact", to: "/contact" },
  ];

  const supportLinks = [
    { label: "Help Center", to: "/help" },
    { label: "FAQs", to: "/faqs" },
    { label: "Terms of Use", to: "/terms" },
    { label: "Privacy Policy", to: "/privacy" },
  ];

  const discoverLinks = [
    { label: "Movies", to: "/movies" },
    { label: "TV Shows", to: "/tv" },
    { label: "New Releases", to: "/movies" },
    { label: "Coming Soon", to: "/movies" },
  ];

  return (
    <footer className="bg-background border-t border-border/30 mt-8">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-16">
          {/* Logo & Description */}
          <div className="space-y-5 text-center md:text-left">
            <Link to="/" className="inline-block">
              <img 
                src={boxflixLogo} 
                alt="Boxflix Home" 
                className="h-8 w-auto mx-auto md:mx-0"
              />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your ultimate destination for streaming the best movies and TV shows. Unlimited entertainment, anytime, anywhere.
            </p>
          </div>

          {/* Company */}
          <div className="text-center md:text-left">
            <h3 className="font-semibold text-foreground mb-5">Company</h3>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.to}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="text-center md:text-left">
            <h3 className="font-semibold text-foreground mb-5">Support</h3>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.to}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Discover */}
          <div className="text-center md:text-left">
            <h3 className="font-semibold text-foreground mb-5">Discover</h3>
            <ul className="space-y-3">
              {discoverLinks.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.to}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-border/30 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} Boxflix. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Developed by{" "}
            <a 
              href="https://nagabyte.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              Naga Byte
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
