import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

interface Booth {
  _id: string;
  label: string;
  location?: string;
  size?: string;
  status?: string;
  exhibitor?: { _id: string; companyName?: string; name?: string };
}

interface ExpoDetail {
  _id: string;
  title: string;
  booths?: Booth[];
}

const FloorPlan = () => {
  const { id } = useParams<{ id: string }>();
  const [selected, setSelected] = useState<string | null>(null);

  const { data: expo, isLoading } = useQuery<ExpoDetail>({
    queryKey: ["expo", id],
    queryFn: () => apiRequest<ExpoDetail>(`/expos/${id}`),
    enabled: !!id
  });

  const booths = expo?.booths ?? [];
  const selectedBooth = booths.find((b) => b._id === selected);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-6 pt-28 pb-16">
        <Link
          to={id ? `/events/${id}` : "/events"}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft size={16} /> Back to event
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            {expo?.title ?? "Event"} — Floor Plan
          </h1>
          <p className="text-muted-foreground">Booth layout and locations.</p>
        </motion.div>

        {isLoading && <div className="text-muted-foreground py-12">Loading floor plan...</div>}

        {!isLoading && booths.length === 0 && (
          <div className="rounded-xl bg-card border border-border p-12 text-center text-muted-foreground">
            No booths defined for this event yet.
          </div>
        )}

        {!isLoading && booths.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 rounded-xl bg-card border border-border p-6">
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-4 text-center">
                Booth grid
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {booths.map((booth) => {
                  const isOccupied = !!booth.exhibitor;
                  const isSelected = selected === booth._id;
                  return (
                    <motion.button
                      key={booth._id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelected(booth._id)}
                      className={`aspect-square rounded-lg border text-xs font-medium flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "ring-2 ring-primary border-primary bg-primary/10"
                          : isOccupied
                            ? "bg-primary/10 border-primary/30 text-primary"
                            : "bg-secondary border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      <MapPin size={12} />
                      <span>{booth.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {selectedBooth && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:w-80 rounded-xl bg-card border border-border p-5 shrink-0"
              >
                <h3 className="font-display font-semibold mb-1">Booth {selectedBooth.label}</h3>
                {selectedBooth.location && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin size={12} /> {selectedBooth.location}
                  </p>
                )}
                {selectedBooth.size && (
                  <p className="text-sm text-muted-foreground mt-1">Size: {selectedBooth.size}</p>
                )}
                {selectedBooth.exhibitor && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-sm font-medium">
                      {selectedBooth.exhibitor.companyName || selectedBooth.exhibitor.name || "Exhibitor"}
                    </p>
                    <Link
                      to={`/events/${id}/exhibitors`}
                      className="text-xs text-primary hover:underline mt-1 inline-block"
                    >
                      View exhibitor profile →
                    </Link>
                  </div>
                )}
                {!selectedBooth.exhibitor && (
                  <p className="text-sm text-muted-foreground mt-2">Available</p>
                )}
              </motion.div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default FloorPlan;
