import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, Send, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    toast({ title: "Message sent!", description: "We'll get back to you soon." });
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-6 pt-28 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Get in touch</h1>
          <p className="text-muted-foreground text-lg mb-10">
            Have a question or feedback? Send us a message and we’ll respond as soon as we can.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="rounded-xl border border-border bg-card p-6">
              <Mail className="text-primary mb-3" size={24} />
              <h3 className="font-display font-semibold mb-1">Email</h3>
              <a href="mailto:support@eventsphere.com" className="text-primary hover:underline text-sm">
                support@eventsphere.com
              </a>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <MapPin className="text-primary mb-3" size={24} />
              <h3 className="font-display font-semibold mb-1">Platform</h3>
              <p className="text-muted-foreground text-sm">EventSphere — Expo & event management</p>
            </div>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSubmit}
            className="rounded-xl border border-border bg-card p-6 md:p-8"
          >
            <h2 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
              <MessageSquare size={20} /> Send a message
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Name</label>
                <Input
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email</label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Message</label>
                <textarea
                  placeholder="How can we help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                />
              </div>
            </div>
            <Button type="submit" className="mt-6 gap-2">
              <Send size={16} /> Send message
            </Button>
          </motion.form>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default Contact;
