import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import heroImage from "@/assets/hero-expo.jpg";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

const HeroSection = () => {
  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: () =>
      apiRequest<{ publishedExpos: number; exhibitorsCount: number; attendeesCount: number }>("/stats")
  });
  const exposCount = stats?.publishedExpos ?? 0;
  const exhibitorsCount = stats?.exhibitorsCount ?? 0;
  const attendeesCount = stats?.attendeesCount ?? 0;
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Expo trade show floor with amber lighting"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/50" />
      </div>

      <div className="container relative mx-auto px-6 pt-32 pb-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 mb-8">
              <Sparkles size={14} className="text-primary" />
              <span className="text-xs font-medium text-primary">The Future of Expo Management</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display text-5xl md:text-7xl font-bold leading-[1.1] mb-6"
          >
            Organize World-Class{" "}
            <span className="text-gradient">Expos & Trade Shows</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-xl mb-10 leading-relaxed"
          >
            Streamline every aspect of your expo — from booth allocation and
            exhibitor management to attendee engagement and real-time analytics.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/auth?mode=register">
              <Button size="lg" className="text-base px-8 glow animate-pulse-glow">
                Start Organizing
                <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
            <Link to="/events">
              <Button size="lg" variant="outline" className="text-base px-8">
                Browse Events
              </Button>
            </Link>
          </motion.div>

          {/* Exhibitor & Attendee - after public expos */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-10 flex flex-col sm:flex-row gap-4"
          >
            <Link to="/auth?mode=register" className="flex-1">
              <div className="rounded-xl border border-border bg-card/50 hover:border-primary/40 hover:bg-card p-5 transition-colors h-full">
                <p className="text-sm font-medium text-primary mb-1">For Exhibitors</p>
                <p className="text-sm text-muted-foreground mb-3">Showcase your business at expos. Apply for a booth and connect with attendees.</p>
                <span className="text-sm font-medium text-primary inline-flex items-center gap-1">
                  Get started <ArrowRight size={14} />
                </span>
              </div>
            </Link>
            <Link to="/events" className="flex-1">
              <div className="rounded-xl border border-border bg-card/50 hover:border-primary/40 hover:bg-card p-5 transition-colors h-full">
                <p className="text-sm font-medium text-primary mb-1">For Attendees</p>
                <p className="text-sm text-muted-foreground mb-3">Discover events, view schedules, and register for sessions.</p>
                <span className="text-sm font-medium text-primary inline-flex items-center gap-1">
                  Browse events <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          </motion.div>

          {/* Stats - real from API */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="flex gap-12 mt-16 pt-8 border-t border-border/50"
          >
            <div>
              <div className="font-display text-2xl md:text-3xl font-bold text-primary">
                {exposCount}
              </div>
              <div className="text-sm text-muted-foreground">Published Expos</div>
            </div>
            <div>
              <div className="font-display text-2xl md:text-3xl font-bold text-primary">
                {exhibitorsCount}
              </div>
              <div className="text-sm text-muted-foreground">Exhibitors</div>
            </div>
            <div>
              <div className="font-display text-2xl md:text-3xl font-bold text-primary">
                {attendeesCount}
              </div>
              <div className="text-sm text-muted-foreground">Attendees</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
