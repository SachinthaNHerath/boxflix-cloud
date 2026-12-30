import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import authHeroImage from "@/assets/auth-hero.jpg";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const FAQs = () => {
  const faqs = [
    {
      category: "Account & Subscription",
      questions: [
        {
          question: "How do I create a Boxflix account?",
          answer: "To create an account, click on the 'Sign Up' button on our homepage. Enter your email address and create a password. You'll receive a verification email to confirm your account.",
        },
        {
          question: "How can I cancel my subscription?",
          answer: "You can cancel your subscription at any time from your Account Settings. Go to Profile > Subscription and click 'Cancel Subscription'. Your access will continue until the end of your billing period.",
        },
        {
          question: "Can I share my account with family members?",
          answer: "Yes! Boxflix allows you to create multiple profiles under one account. Premium plans support up to 5 profiles with simultaneous streaming on multiple devices.",
        },
      ],
    },
    {
      category: "Streaming & Playback",
      questions: [
        {
          question: "What devices can I watch Boxflix on?",
          answer: "Boxflix is available on smart TVs, smartphones, tablets, computers, and streaming devices like Roku and Fire TV. Simply download our app or visit our website to start streaming.",
        },
        {
          question: "Can I download content for offline viewing?",
          answer: "Yes, you can download movies and TV shows on our mobile app for offline viewing. Downloaded content is available for 30 days and expires 48 hours after you start watching.",
        },
        {
          question: "Why is my video buffering?",
          answer: "Buffering can occur due to slow internet connection. We recommend a minimum speed of 5 Mbps for HD streaming and 25 Mbps for 4K. Try restarting your router or closing other bandwidth-heavy applications.",
        },
      ],
    },
    {
      category: "Billing & Payments",
      questions: [
        {
          question: "What payment methods do you accept?",
          answer: "We accept major credit cards (Visa, Mastercard, American Express), PayPal, and in some regions, mobile payment options. All payments are processed securely.",
        },
        {
          question: "When will I be charged?",
          answer: "You'll be charged on the same date each month based on when you started your subscription. You can view your billing date in Account Settings.",
        },
        {
          question: "Is there a free trial available?",
          answer: "Yes! New subscribers can enjoy a 7-day free trial. You won't be charged until the trial period ends, and you can cancel anytime before then.",
        },
      ],
    },
    {
      category: "Content & Features",
      questions: [
        {
          question: "How often is new content added?",
          answer: "We add new movies and TV shows every week. Check our 'New Releases' section to discover the latest additions to our library.",
        },
        {
          question: "Do you have subtitles and audio options?",
          answer: "Most of our content includes subtitles in multiple languages and audio descriptions. You can adjust these settings during playback by clicking the CC or audio icon.",
        },
        {
          question: "Can I request specific movies or shows?",
          answer: "While we can't guarantee specific requests, we value your feedback! Visit our Help Center to submit content suggestions to our team.",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="FAQs — Frequently Asked Questions | Boxflix"
        description="Answers to common Boxflix questions about accounts, subscriptions, streaming, billing, and content."
        path="/faqs"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.flatMap((s) =>
            s.questions.map((q) => ({
              "@type": "Question",
              name: q.question,
              acceptedAnswer: { "@type": "Answer", text: q.answer },
            }))
          ),
        }}
      />
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh]">
        <div className="absolute inset-0">
          <img
            src={authHeroImage}
            alt="FAQs"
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
          
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-16">FAQs</h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
            Find answers to commonly asked questions about Boxflix.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {faqs.map((section) => (
          <section key={section.category} className="mb-12">
            <h2 className="text-xl font-display font-semibold mb-6">{section.category}</h2>
            <Accordion type="single" collapsible className="space-y-4">
              {section.questions.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`${section.category}-${index}`}
                  className="glass rounded-xl px-6 border-none"
                >
                  <AccordionTrigger className="text-left hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}

        {/* Still have questions */}
        <div className="glass rounded-xl p-8 text-center">
          <h2 className="text-xl font-display font-semibold mb-2">Still have questions?</h2>
          <p className="text-muted-foreground mb-4">
            Can't find what you're looking for? Our team is here to help.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/help">
              <Button variant="outline">Help Center</Button>
            </Link>
            <Link to="/contact">
              <Button>Contact Us</Button>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FAQs;
