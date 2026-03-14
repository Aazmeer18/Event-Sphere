import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Calendar, MapPin, Users, Bookmark } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

interface Expo {
  _id: string;
  title: string;
  description?: string;
  date: string;
  location: string;
  theme?: string;
  booths?: { exhibitor?: string }[];
}

const Events = () => {
  const [search, setSearch] = useState("");

  const { data: expos = [], isLoading } = useQuery<Expo[]>({
    queryKey: ["expos-public"],
    queryFn: () => apiRequest<Expo[]>("/expos", { auth: false })
  });

  const filtered = expos.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      (e.description ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (e.theme ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-6 pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Browse Events</h1>
          <p className="text-muted-foreground text-lg">
            Find and register for upcoming expos and trade shows.
          </p>
        </motion.div>

        <div className="relative max-w-md mb-8">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-card"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {isLoading && (
            <div className="col-span-2 text-sm text-muted-foreground">Loading events...</div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="col-span-2 text-muted-foreground">No published events yet.</div>
          )}
          {filtered.map((event, i) => (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl bg-card border border-border p-6 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-4">
                {event.theme && (
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    {event.theme}
                  </span>
                )}
              </div>
              <h3 className="font-display text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                {event.title}
              </h3>
              <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                {event.description || "No description."}
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-5">
                <span className="flex items-center gap-1">
                  <Calendar size={14} /> {new Date(event.date).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={14} /> {event.location}
                </span>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex gap-4 text-sm">
                  <span>
                    <strong className="text-foreground">
                      {event.booths?.filter((b) => b.exhibitor).length ?? 0}
                    </strong>{" "}
                    exhibitors
                  </span>
                </div>
                <Button size="sm" asChild>
                  <Link to={`/schedule?expoId=${event._id}`}>View Schedule</Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Events;
