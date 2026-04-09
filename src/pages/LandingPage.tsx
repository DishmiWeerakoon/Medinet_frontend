import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Stethoscope, Shield, Activity, Calendar, MessageCircle, Utensils, ArrowRight, Heart, Users, Star } from "lucide-react";

const features = [
  { icon: Activity, title: "Symptom Analysis", desc: "Search symptoms and discover possible conditions with our intelligent checker." },
  { icon: Utensils, title: "Diet & Workout Plans", desc: "Get personalized diet and exercise recommendations for your health needs." },
  { icon: Calendar, title: "Appointment Booking", desc: "Book appointments with doctors across Sri Lanka — in-person or video." },
  { icon: MessageCircle, title: "AI Health Assistant", desc: "Chat with our AI assistant for instant health tips and guidance." },
  { icon: Shield, title: "Health Tracker", desc: "Track your daily diet and workout activities with visual progress charts." },
  { icon: Heart, title: "Holistic Care", desc: "Complete health management from symptom analysis to recovery plans." },
];

const stats = [
  //{ value: "10,000+", label: "Active Patients" },
  //{ value: "500+", label: "Verified Doctors" },
  //{ value: "50+", label: "Medical Centers" },
  //{ value: "98%", label: "Satisfaction Rate" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <Stethoscope className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">MediNet</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm" className="gradient-primary border-0 text-primary-foreground">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section 
        className="relative overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: "url('/health-bg.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[5px]" />
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Heart className="h-4 w-4" /> Your Health, Our Priority
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-extrabold text-white/90 leading-tight mb-6 animate-fade-in">
              Smart Healthcare
              <span className="block gradient-primary bg-clip-text text-transparent" style={{ WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                At Your Fingertips
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto animate-fade-in">
              Check symptoms, get personalized health plans, book appointments, and track your wellness journey.
            </p>
            <div className="flex items-center justify-center gap-4 animate-fade-in">
              <Link to="/signup">
                <Button size="lg" className="gradient-primary border-0 text-primary-foreground font-semibold px-8">
                  Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="font-semibold px-8">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border/50 bg-card">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-display font-extrabold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-display font-bold text-foreground mb-3">Everything You Need</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">Comprehensive tools to manage your health journey from start to finish.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <Card key={i} className="shadow-card border-border/50 hover:shadow-elevated transition-all hover:-translate-y-1 group">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:gradient-primary transition-all">
                  <f.icon className="h-6 w-6 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-hero py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-display font-bold text-primary-foreground mb-4">Ready to Take Control of Your Health?</h2>
          <p className="text-primary-foreground/80 mb-8 text-lg">Join thousands of users already managing their wellness with MediNet.</p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" variant="secondary" className="font-semibold px-8">
                Create Free Account <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-primary" />
            <span className="font-display font-bold text-foreground">MediNet</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 MediNet. All rights reserved.</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="hover:text-foreground cursor-pointer">Privacy</span>
            <span className="hover:text-foreground cursor-pointer">Terms</span>
            <span className="hover:text-foreground cursor-pointer">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
