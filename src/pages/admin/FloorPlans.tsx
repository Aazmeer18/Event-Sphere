import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, ZoomIn, ZoomOut, Grid3X3 } from "lucide-react";
import { Button } from "@/components/ui/button";

const boothGrid = Array.from({ length: 48 }, (_, i) => ({
  id: `${String.fromCharCode(65 + Math.floor(i / 8))}-${String(i % 8 + 1).padStart(2, "0")}`,
  status: i < 12 ? "occupied" : i < 20 ? "reserved" : i < 24 ? "unavailable" : "available",
  exhibitor: i < 12 ? ["TechNova", "GreenLeaf", "MedCore", "DataStream", "EcoBuilders", "FutureMobility", "AquaTech", "SolarGen", "CloudPeak", "NexGen", "ByteForge", "QuantumLab"][i] : undefined,
  size: i % 5 === 0 ? "large" : "standard",
}));

const legend = [
  { label: "Available", color: "bg-secondary" },
  { label: "Reserved", color: "bg-accent/30" },
  { label: "Occupied", color: "bg-primary/20 border-primary/50" },
  { label: "Unavailable", color: "bg-muted" },
];

const FloorPlans = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedBooth = boothGrid.find(b => b.id === selected);

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Floor Plans</h1>
          <p className="text-muted-foreground mt-1">Manage booth allocations and floor layout</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="icon"><ZoomOut size={16} /></Button>
          <Button variant="secondary" size="icon"><ZoomIn size={16} /></Button>
          <Button variant="secondary" size="icon"><Grid3X3 size={16} /></Button>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        {legend.map(l => (
          <div key={l.label} className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className={`h-4 w-4 rounded border border-border ${l.color}`} />
            {l.label}
          </div>
        ))}
      </div>

      <div className="flex gap-6">
        <div className="flex-1 rounded-xl bg-card border border-border p-6">
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-4 text-center">
            Tech Innovation Summit 2026 — Convention Center A
          </div>
          <div className="grid grid-cols-8 gap-2">
            {boothGrid.map((booth) => (
              <motion.button
                key={booth.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelected(booth.id)}
                className={`aspect-square rounded-lg border text-xs font-medium flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  selected === booth.id ? "ring-2 ring-primary border-primary" :
                  booth.status === "occupied" ? "bg-primary/10 border-primary/30 text-primary" :
                  booth.status === "reserved" ? "bg-accent/10 border-accent/30 text-accent" :
                  booth.status === "unavailable" ? "bg-muted border-border text-muted-foreground opacity-50" :
                  "bg-secondary border-border text-secondary-foreground hover:border-primary/30"
                }`}
              >
                <MapPin size={10} />
                <span>{booth.id}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {selectedBooth && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-72 rounded-xl bg-card border border-border p-5"
          >
            <h3 className="font-display font-semibold mb-1">Booth {selectedBooth.id}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
              selectedBooth.status === "occupied" ? "bg-primary/10 text-primary" :
              selectedBooth.status === "reserved" ? "bg-accent/10 text-accent" :
              selectedBooth.status === "available" ? "bg-secondary text-secondary-foreground" :
              "bg-muted text-muted-foreground"
            }`}>
              {selectedBooth.status}
            </span>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <div className="text-muted-foreground text-xs">Size</div>
                <div className="font-medium capitalize">{selectedBooth.size}</div>
              </div>
              {selectedBooth.exhibitor && (
                <div>
                  <div className="text-muted-foreground text-xs">Exhibitor</div>
                  <div className="font-medium">{selectedBooth.exhibitor}</div>
                </div>
              )}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {selectedBooth.status === "available" && <Button size="sm">Assign Exhibitor</Button>}
              {selectedBooth.status === "occupied" && <Button size="sm" variant="secondary">View Details</Button>}
              {selectedBooth.status !== "unavailable" && <Button size="sm" variant="ghost">Mark Unavailable</Button>}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default FloorPlans;
