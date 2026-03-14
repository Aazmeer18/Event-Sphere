import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, MapPin, Building2, Mail, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

interface Booth {
  _id: string;
  label?: string;
  location?: string;
  size?: string;
}

interface Exhibitor {
  _id: string;
  name?: string;
  email?: string;
  companyName?: string;
  logo?: string;
  companyDescription?: string;
}

interface ExhibitorItem {
  booth: Booth;
  exhibitor: Exhibitor;
  products: string;
}

const ExhibitorsList = () => {
  const { id } = useParams<{ id: string }>();
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const { data: list = [], isLoading } = useQuery<ExhibitorItem[]>({
    queryKey: ["expo-exhibitors", id],
    queryFn: () => apiRequest<ExhibitorItem[]>(`/expos/${id}/exhibitors`),
    enabled: !!id
  });

  const filtered = list.filter((item) => {
    const company = (item.exhibitor?.companyName ?? "").toLowerCase();
    const name = (item.exhibitor?.name ?? "").toLowerCase();
    const products = (item.products ?? "").toLowerCase();
    const boothLoc = (item.booth?.location ?? "").toLowerCase();
    const boothLabel = (item.booth?.label ?? "").toLowerCase();
    const q = search.toLowerCase().trim();
    const matchSearch = !q || company.includes(q) || name.includes(q) || products.includes(q) || boothLabel.includes(q);
    const matchLoc = !locationFilter.trim() || boothLoc.includes(locationFilter.toLowerCase()) || boothLabel.includes(locationFilter.toLowerCase());
    return matchSearch && matchLoc;
  });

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
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Exhibitors</h1>
          <p className="text-muted-foreground">Search and filter by company, booth, or location.</p>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search company, name, or products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card"
            />
          </div>
          <Input
            placeholder="Booth / location filter"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="sm:w-48 bg-card"
          />
        </div>

        {isLoading && (
          <div className="text-muted-foreground py-12">Loading exhibitors...</div>
        )}
        {!isLoading && filtered.length === 0 && (
          <div className="text-muted-foreground py-12">No exhibitors match your filters.</div>
        )}
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((item, i) => (
            <motion.div
              key={item.booth._id + (item.exhibitor?._id ?? "")}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl bg-card border border-border p-6 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {item.booth?.label && (
                      <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium flex items-center gap-1">
                        <MapPin size={10} /> Booth {item.booth.label}
                      </span>
                    )}
                    {item.booth?.location && (
                      <span className="text-xs text-muted-foreground">{item.booth.location}</span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold mb-1">
                    {item.exhibitor?.companyName || item.exhibitor?.name || "Exhibitor"}
                  </h3>
                  {item.exhibitor?.companyDescription && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {item.exhibitor.companyDescription}
                    </p>
                  )}
                  {item.products && (
                    <p className="text-xs text-muted-foreground mb-2">
                      <Building2 size={12} className="inline mr-1" /> {item.products}
                    </p>
                  )}
                  {item.exhibitor?.email && (
                    <a
                      href={`mailto:${item.exhibitor.email}`}
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      <Mail size={14} /> Contact
                    </a>
                  )}
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to={id ? `/attendee/messages?to=${item.exhibitor?._id}&expoId=${id}` : "/attendee/messages"}>Message</Link>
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

export default ExhibitorsList;
