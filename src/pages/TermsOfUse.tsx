import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import authHeroImage from "@/assets/auth-hero.jpg";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const TermsOfUse = () => {
  const lastUpdated = "January 1, 2026";

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Terms of Use | Boxflix"
        description="Read the Boxflix Terms of Use covering membership, billing, use restrictions, intellectual property, and limitations of liability."
        path="/terms"
      />
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <div className="absolute inset-0">
          <img
            src={authHeroImage}
            alt="Terms of Use"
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
          
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-16">Terms of Use</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
            Last updated: {lastUpdated}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using Boxflix's services, you agree to be bound by these Terms of Use 
              and our Privacy Policy. If you do not agree to these terms, please do not use our services. 
              We reserve the right to modify these terms at any time, and your continued use of our 
              services constitutes acceptance of any changes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">2. Description of Service</h2>
            <p className="text-muted-foreground leading-relaxed">
              Boxflix provides a subscription-based streaming service that allows members to access 
              movies, TV shows, and other entertainment content. The content available may vary by 
              location and is subject to change. We continuously update our library to provide you 
              with the best entertainment experience.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">3. Membership and Billing</h2>
            <p className="text-muted-foreground leading-relaxed">
              To use our service, you must be at least 18 years old and provide accurate billing 
              information. Your subscription will automatically renew unless cancelled before the 
              renewal date. Billing occurs on a monthly basis, and you may cancel at any time 
              through your account settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">4. Use Restrictions</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You agree not to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Share your account credentials with others outside your household</li>
              <li>Download, reproduce, or distribute content without authorization</li>
              <li>Use VPNs or proxies to access content not available in your region</li>
              <li>Circumvent any technology used to protect our content</li>
              <li>Use automated systems to access our service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">5. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              All content provided through Boxflix, including but not limited to movies, TV shows, 
              graphics, and software, is protected by copyright and other intellectual property laws. 
              You are granted a limited, non-exclusive license to access content for personal, 
              non-commercial use only.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">6. Disclaimer of Warranties</h2>
            <p className="text-muted-foreground leading-relaxed">
              Boxflix provides its services "as is" without warranties of any kind. We do not 
              guarantee uninterrupted or error-free service. We are not responsible for any 
              issues arising from third-party devices or internet connectivity problems.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">7. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">
              To the maximum extent permitted by law, Boxflix shall not be liable for any indirect, 
              incidental, special, or consequential damages arising from your use of our services. 
              Our total liability shall not exceed the amount paid by you in the twelve months 
              preceding the claim.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">8. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These Terms of Use shall be governed by and construed in accordance with the laws 
              of the State of California, without regard to its conflict of law provisions. 
              Any disputes shall be resolved in the courts of Los Angeles County, California.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-display font-semibold mb-4">9. Contact Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have any questions about these Terms of Use, please contact us at{" "}
              <Link to="/contact" className="text-primary hover:underline">
                our contact page
              </Link>{" "}
              or email us at legal@boxflix.com.
            </p>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TermsOfUse;
