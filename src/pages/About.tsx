import { motion } from "framer-motion";
import { Calendar, Users, MapPin, MessageSquare, Target, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const About = () => {
  const points = [
    {
      icon: Calendar,
      title: "One platform for everyone",
      text: "From creating events and managing booths to registering for sessions and messaging exhibitors — everything in one place.",
    },
    {
      icon: Users,
      title: "For organizers, exhibitors & attendees",
      text: "Organizers publish expos and manage schedules. Exhibitors apply for booths and showcase their business. Attendees discover events, register, and connect.",
    },
    {
      icon: MapPin,
      title: "Floor plans & schedules",
      text: "View booth layouts, exhibitor profiles, and session schedules. Bookmark sessions and set reminders so you never miss what matters.",
    },
    {
      icon: MessageSquare,
      title: "Stay connected",
      text: "Message organizers for support or reach out to exhibitors directly. All conversations are in-app and organized by event.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-6 pt-28 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 mb-6">
            <Sparkles size={14} className="text-primary" />
            <span className="text-sm font-medium text-primary">About EventSphere</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Making every expo{" "}
            <span className="text-primary">simple and engaging</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            EventSphere helps organizers run professional expos, exhibitors showcase their brands, and attendees discover events, register for sessions, and connect with people that matter.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20"
        >
          {points.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-6 hover:border-primary/30 transition-colors"
            >
              <item.icon className="text-primary mb-3" size={28} />
              <h3 className="font-display text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{item.text}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-border bg-card p-8 md:p-12 text-center max-w-2xl mx-auto"
        >
          <Target className="mx-auto text-primary mb-4" size={40} />
          <h2 className="font-display text-2xl font-bold mb-3">Our goal</h2>
          <p className="text-muted-foreground mb-6">
            To bring organizers, exhibitors, and attendees onto one platform so that planning, exhibiting, and attending events becomes straightforward and rewarding.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/events">Browse events</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/schedule">View schedule</Link>
            </Button>
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default About;
