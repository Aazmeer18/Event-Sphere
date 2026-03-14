import { motion } from "framer-motion";
import { Calendar, Users, MapPin, TrendingUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

interface ExpoDoc {
  _id: string;
  title: string;
  date: string;
  location: string;
  isPublished?: boolean;
  booths?: { exhibitor?: string; status?: string }[];
  sessions?: unknown[];
}

const AdminDashboard = () => {
  const user = getCurrentUser();
  const location = useLocation();
  const base = location.pathname.startsWith("/organizer") ? "/organizer" : "/admin";
  const isAdmin = user?.role === "admin";

  const { data: expos = [], isLoading } = useQuery<ExpoDoc[]>({
    queryKey: ["expos-manage"],
    queryFn: () => apiRequest<ExpoDoc[]>("/expos/manage", { auth: true })
  });

  const totalExpos = expos.length;
  const totalBooths = expos.reduce((sum, e) => sum + (e.booths?.length ?? 0), 0);
  const exhibitorCount = expos.reduce(
    (sum, e) => sum + (e.booths?.filter((b) => b.exhibitor).length ?? 0),
    0
  );
  const totalSessions = expos.reduce((sum, e) => sum + (e.sessions?.length ?? 0), 0);
  const recentExpos = expos.slice(0, 5);

  const stats = [
    { label: "Expos", value: String(totalExpos), icon: Calendar },
    { label: "Exhibitors", value: String(exhibitorCount), icon: Users },
    { label: "Total Booths", value: String(totalBooths), icon: MapPin },
    { label: "Sessions", value: String(totalSessions), icon: TrendingUp }
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">
            {isAdmin ? "Admin Dashboard" : "Organizer Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {isAdmin ? "Admin" : user?.name ?? "Organizer"}
          </p>
        </div>
        <Button asChild>
          <Link to={`${base}/expos`}>
            <Plus size={16} className="mr-2" />
            New Expo
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-xl bg-card border border-border"
          >
            <div className="flex items-center justify-between mb-3">
              <stat.icon size={20} className="text-primary" />
            </div>
            <div className="font-display text-2xl font-bold">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            {isAdmin ? "All Expos" : "Your Expos"}
          </h2>
          <Button variant="ghost" size="sm" className="text-primary" asChild>
            <Link to={`${base}/expos`}>View All</Link>
          </Button>
        </div>
        <div className="divide-y divide-border">
          {isLoading && (
            <div className="p-5 text-sm text-muted-foreground">Loading...</div>
          )}
          {!isLoading && recentExpos.length === 0 && (
            <div className="p-5 text-sm text-muted-foreground">No expos yet. Create one from Expos.</div>
          )}
          {recentExpos.map((expo) => (
            <div
              key={expo._id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-secondary/50 transition-colors"
            >
              <div>
                <h3 className="font-medium">{expo.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {new Date(expo.date).toLocaleDateString()} · {expo.location}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-sm font-medium">
                    {expo.booths?.filter((b) => b.exhibitor).length ?? 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Exhibitors</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{expo.sessions?.length ?? 0}</div>
                  <div className="text-xs text-muted-foreground">Sessions</div>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    expo.isPublished ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {expo.isPublished ? "Published" : "Draft"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
