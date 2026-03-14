import { motion } from "framer-motion";
import { TrendingUp, Users, MapPin, Calendar, BarChart3, LayoutGrid } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

interface SessionDoc {
  _id: string;
  title: string;
  attendees?: string[];
}

interface ExpoDoc {
  _id: string;
  title: string;
  date?: string;
  booths?: { _id?: string; exhibitor?: string; label?: string }[];
  sessions?: SessionDoc[];
}

const Analytics = () => {
  const { data: expos = [], isLoading } = useQuery<ExpoDoc[]>({
    queryKey: ["expos-manage"],
    queryFn: () => apiRequest<ExpoDoc[]>("/expos/manage", { auth: true })
  });

  const totalExpos = expos.length;
  const totalBooths = expos.reduce((s, e) => s + (e.booths?.length ?? 0), 0);
  const exhibitorCount = expos.reduce(
    (s, e) => s + (e.booths?.filter((b) => b.exhibitor).length ?? 0),
    0
  );
  const totalSessions = expos.reduce((s, e) => s + (e.sessions?.length ?? 0), 0);

  const stats = [
    { label: "Total Expos", value: String(totalExpos), icon: Calendar },
    { label: "Exhibitors", value: String(exhibitorCount), icon: Users },
    { label: "Total Booths", value: String(totalBooths), icon: MapPin },
    { label: "Sessions", value: String(totalSessions), icon: TrendingUp }
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Analytics & Reports</h1>
        <p className="text-muted-foreground mt-1">Real-time insights: attendee engagement, booth traffic, session popularity</p>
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
            <div className="font-display text-2xl font-bold">
              {isLoading ? "—" : stat.value}
            </div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-5 rounded-xl bg-card border border-border"
        >
          <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
            <LayoutGrid size={18} /> Booth utilization
          </h3>
          {expos.length === 0 ? (
            <p className="text-sm text-muted-foreground">No expos yet.</p>
          ) : (
            <ul className="space-y-3">
              {expos.map((e) => {
                const total = e.booths?.length ?? 0;
                const occupied = e.booths?.filter((b) => b.exhibitor).length ?? 0;
                const pct = total ? Math.round((occupied / total) * 100) : 0;
                return (
                  <li key={e._id} className="flex justify-between items-center text-sm">
                    <span className="font-medium truncate mr-2">{e.title}</span>
                    <span className="text-muted-foreground shrink-0">
                      {occupied} / {total} booths ({pct}%)
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-5 rounded-xl bg-card border border-border"
        >
          <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
            <BarChart3 size={18} /> Session popularity
          </h3>
          {expos.length === 0 ? (
            <p className="text-sm text-muted-foreground">No expos yet.</p>
          ) : (
            <ul className="space-y-4">
              {expos.map((e) => {
                const sessions = [...(e.sessions ?? [])].sort(
                  (a, b) => (b.attendees?.length ?? 0) - (a.attendees?.length ?? 0)
                );
                const top = sessions.slice(0, 5);
                if (top.length === 0) return null;
                return (
                  <li key={e._id}>
                    <p className="text-xs font-medium text-muted-foreground mb-2">{e.title}</p>
                    <ul className="space-y-1.5">
                      {top.map((s) => (
                        <li key={s._id} className="flex justify-between text-sm">
                          <span className="truncate mr-2">{s.title}</span>
                          <span className="text-primary font-medium shrink-0">{s.attendees?.length ?? 0} attendees</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="p-5 rounded-xl bg-card border border-border"
      >
        <h3 className="font-display font-semibold mb-4">Expo performance</h3>
        <p className="text-muted-foreground text-sm">
          All metrics above are from your live data. Booth utilization shows occupied vs total booths per expo; session popularity shows attendee count per session. Refresh the page to see the latest.
        </p>
      </motion.div>
    </div>
  );
};

export default Analytics;
