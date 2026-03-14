import { motion } from "framer-motion";
import { LayoutGrid, Users, Calendar, BarChart3, MessageSquare, MapPin } from "lucide-react";

const features = [
  {
    icon: LayoutGrid,
    title: "Booth Management",
    description: "Interactive floor plans with drag-and-drop booth allocation and real-time availability.",
  },
  {
    icon: Users,
    title: "Exhibitor Portal",
    description: "Self-service portal for exhibitors to register, manage profiles, and select booth spaces.",
  },
  {
    icon: Calendar,
    title: "Schedule Builder",
    description: "Create detailed event schedules with sessions, speakers, and time slots.",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    description: "Real-time dashboards tracking attendance, booth traffic, and session engagement.",
  },
  {
    icon: MessageSquare,
    title: "Communication Hub",
    description: "Built-in messaging between organizers, exhibitors, and attendees.",
  },
  {
    icon: MapPin,
    title: "Attendee Navigation",
    description: "Interactive maps and personalized schedules for seamless attendee experiences.",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
            Everything You Need to{" "}
            <span className="text-gradient">Run an Expo</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A complete platform for organizers, exhibitors, and attendees.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-all duration-300 card-shadow"
            >
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="text-primary" size={24} />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
