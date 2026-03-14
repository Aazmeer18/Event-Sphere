import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Bookmark, Bell, MessageSquare, Users, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

interface MyRegistrations {
  expoRegistrations: { expoId: string; expo: { _id: string; title?: string; date?: string; location?: string } }[];
  sessionRegistrations: {
    expoId: string;
    expoTitle?: string;
    sessionId: string;
    sessionTitle?: string;
    startTime: string;
    endTime: string;
  }[];
  bookmarks: {
    _id: string;
    expoId: string;
    expoTitle?: string;
    sessionId: string;
  }[];
}

interface Reminder {
  _id: string;
  expoId: string;
  expoTitle?: string;
  sessionId: string;
  sessionTitle?: string;
  startTime: string;
  endTime?: string;
  remindAt: string;
}

const Dashboard = () => {
  const { data: reg, isLoading } = useQuery<MyRegistrations>({
    queryKey: ["attendee-registrations"],
    queryFn: () => apiRequest<MyRegistrations>("/attendees/my-registrations", { auth: true })
  });

  const { data: reminders = [] } = useQuery<Reminder[]>({
    queryKey: ["attendee-reminders"],
    queryFn: () => apiRequest<Reminder[]>("/attendees/reminders", { auth: true })
  });

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">My Dashboard</h1>
        <p className="text-muted-foreground mt-1">Your event registrations, bookmarks, and reminders</p>
      </div>

      {isLoading && <div className="text-muted-foreground">Loading...</div>}

      {!isLoading && reg && (
        <div className="space-y-8">
          {/* My event registrations */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-card border border-border p-6"
          >
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
              <Calendar size={20} /> My event registrations
            </h2>
            {reg.expoRegistrations.length === 0 ? (
              <p className="text-muted-foreground text-sm">You haven’t registered for any events yet.</p>
            ) : (
              <ul className="space-y-3">
                {reg.expoRegistrations.map((r) => (
                  <li key={r.expoId} className="flex items-center justify-between gap-4 py-2 border-b border-border last:border-0">
                    <div>
                      <Link to={`/events/${r.expoId}`} className="font-medium hover:text-primary">
                        {r.expo?.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {r.expo?.date && formatDate(r.expo.date)} · {r.expo?.location}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/schedule?expoId=${r.expoId}`}>Schedule</Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/events/${r.expoId}/exhibitors`}>
                          <Users size={14} className="mr-1" /> Exhibitors
                        </Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" className="mt-4" asChild>
              <Link to="/events">Browse events</Link>
            </Button>
          </motion.section>

          {/* Session registrations */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-xl bg-card border border-border p-6"
          >
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
              <Calendar size={20} /> Sessions I’m attending
            </h2>
            {reg.sessionRegistrations.length === 0 ? (
              <p className="text-muted-foreground text-sm">No session registrations yet. Register from the schedule.</p>
            ) : (
              <ul className="space-y-2">
                {reg.sessionRegistrations.map((s) => (
                  <li key={s.expoId + s.sessionId} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                    <span className="font-medium">{s.sessionTitle}</span>
                    <span className="text-muted-foreground">
                      {s.expoTitle} · {formatDate(s.startTime)} {formatTime(s.startTime)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link to="/schedule">View schedule</Link>
            </Button>
          </motion.section>

          {/* Bookmarks */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl bg-card border border-border p-6"
          >
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
              <Bookmark size={20} /> Saved sessions ({reg.bookmarks.length})
            </h2>
            {reg.bookmarks.length === 0 ? (
              <p className="text-muted-foreground text-sm">No bookmarked sessions. Save sessions from the schedule.</p>
            ) : (
              <ul className="space-y-2">
                {reg.bookmarks.slice(0, 10).map((b) => (
                  <li key={b._id} className="text-sm py-2 border-b border-border last:border-0">
                    <Link to={`/schedule?expoId=${b.expoId}`} className="hover:text-primary">
                      {b.expoTitle} — Session {b.sessionId}
                    </Link>
                  </li>
                ))}
                {reg.bookmarks.length > 10 && (
                  <p className="text-xs text-muted-foreground mt-2">+{reg.bookmarks.length - 10} more</p>
                )}
              </ul>
            )}
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link to="/schedule">View schedule</Link>
            </Button>
          </motion.section>

          {/* Reminders */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-xl bg-card border border-border p-6"
          >
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
              <Bell size={20} /> Reminders ({reminders.length})
            </h2>
            {reminders.length === 0 ? (
              <p className="text-muted-foreground text-sm">No reminders set. Add reminders from the schedule.</p>
            ) : (
              <ul className="space-y-2">
                {reminders.slice(0, 10).map((r) => (
                  <li key={r._id} className="text-sm py-2 border-b border-border last:border-0">
                    <span className="font-medium">{r.sessionTitle}</span>
                    <span className="text-muted-foreground ml-2">
                      Remind at {formatDate(r.remindAt)} {formatTime(r.remindAt)} · {r.expoTitle}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link to="/schedule">View schedule</Link>
            </Button>
          </motion.section>

          <div className="flex gap-3">
            <Button asChild>
              <Link to="/events">Browse events</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/attendee/messages">
                <MessageSquare size={16} className="mr-2" /> Messages
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
