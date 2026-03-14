import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, MapPin, Users, Bookmark, BookmarkCheck, Search, UserPlus, UserMinus, Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

interface Expo {
  _id: string;
  title: string;
  date: string;
}

interface Session {
  _id: string;
  title: string;
  description?: string;
  speaker?: string;
  location?: string;
  startTime: string;
  endTime: string;
  capacity?: number;
  attendees?: string[];
}

interface BookmarkItem {
  _id: string;
  expoId: string;
  sessionId: string;
  sessionTitle?: string;
  startTime?: string;
  endTime?: string;
}

interface ReminderItem {
  _id: string;
  expoId: string;
  sessionId: string;
  sessionTitle?: string;
  remindAt: string;
}

const Schedule = () => {
  const [searchParams] = useSearchParams();
  const expoIdFromUrl = searchParams.get("expoId");
  const [selectedExpoId, setSelectedExpoId] = useState<string | null>(expoIdFromUrl);
  const [localBookmarked, setLocalBookmarked] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const user = getCurrentUser();
  const isAttendee = user?.role === "attendee";

  const { data: expos = [] } = useQuery<Expo[]>({
    queryKey: ["expos-public"],
    queryFn: () => apiRequest<Expo[]>("/expos", { auth: false })
  });

  const effectiveExpoId = selectedExpoId || expos[0]?._id || expoIdFromUrl;

  const { data: sessions = [], isLoading } = useQuery<Session[]>({
    queryKey: ["schedule", effectiveExpoId],
    queryFn: () => apiRequest<Session[]>(`/schedule/${effectiveExpoId}`),
    enabled: !!effectiveExpoId
  });

  const { data: serverBookmarks = [] } = useQuery<BookmarkItem[]>({
    queryKey: ["attendee-bookmarks"],
    queryFn: () => apiRequest<BookmarkItem[]>("/attendees/bookmarks", { auth: true }),
    enabled: !!isAttendee
  });

  const { data: serverReminders = [] } = useQuery<ReminderItem[]>({
    queryKey: ["attendee-reminders"],
    queryFn: () => apiRequest<ReminderItem[]>("/attendees/reminders", { auth: true }),
    enabled: !!isAttendee
  });

  const currentExpo = expos.find((e) => e._id === effectiveExpoId);
  const filtered = sessions.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      (s.speaker ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const bookmarksForExpo = isAttendee
    ? serverBookmarks.filter((b) => b.expoId === effectiveExpoId)
    : [];
  const remindersForExpo = isAttendee
    ? serverReminders.filter((r) => r.expoId === effectiveExpoId)
    : [];

  const isBookmarked = (sessionId: string) => {
    if (isAttendee) return bookmarksForExpo.some((b) => b.sessionId === sessionId);
    return localBookmarked.includes(sessionId);
  };

  const bookmarkIdFor = (sessionId: string) =>
    bookmarksForExpo.find((b) => b.sessionId === sessionId)?._id;

  const isReminderSet = (sessionId: string) =>
    remindersForExpo.some((r) => r.sessionId === sessionId);

  const reminderIdFor = (sessionId: string) =>
    remindersForExpo.find((r) => r.sessionId === sessionId)?._id;

  const isRegistered = (session: Session) => {
    if (!user?.id || !session.attendees) return false;
    return session.attendees.some((id) => String(id) === String(user.id));
  };

  const addBookmark = useMutation({
    mutationFn: (payload: { expoId: string; sessionId: string }) =>
      apiRequest("/attendees/bookmarks", { method: "POST", auth: true, body: payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendee-bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["attendee-registrations"] });
    },
    onError: (e: Error) => toast({ title: "Could not save", description: e.message, variant: "destructive" })
  });

  const removeBookmark = useMutation({
    mutationFn: (id: string) => apiRequest(`/attendees/bookmarks/${id}`, { method: "DELETE", auth: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendee-bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["attendee-registrations"] });
    },
    onError: (e: Error) => toast({ title: "Could not remove bookmark", description: e.message, variant: "destructive" })
  });

  const registerSession = useMutation({
    mutationFn: ({ expoId, sessionId }: { expoId: string; sessionId: string }) =>
      apiRequest(`/attendees/register-session/${expoId}/${sessionId}`, { method: "POST", auth: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule", effectiveExpoId] });
      queryClient.invalidateQueries({ queryKey: ["attendee-registrations"] });
      toast({ title: "Registered for session" });
    },
    onError: (e: Error) => toast({ title: "Registration failed", description: e.message, variant: "destructive" })
  });

  const unregisterSession = useMutation({
    mutationFn: ({ expoId, sessionId }: { expoId: string; sessionId: string }) =>
      apiRequest(`/attendees/register-session/${expoId}/${sessionId}`, { method: "DELETE", auth: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule", effectiveExpoId] });
      queryClient.invalidateQueries({ queryKey: ["attendee-registrations"] });
      toast({ title: "Unregistered from session" });
    },
    onError: (e: Error) => toast({ title: "Could not unregister", description: e.message, variant: "destructive" })
  });

  const addReminder = useMutation({
    mutationFn: (payload: { expoId: string; sessionId: string }) =>
      apiRequest("/attendees/reminders", { method: "POST", auth: true, body: payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendee-reminders"] });
      toast({ title: "Reminder set (15 min before session)" });
    },
    onError: (e: Error) => toast({ title: "Could not set reminder", description: e.message, variant: "destructive" })
  });

  const removeReminder = useMutation({
    mutationFn: (id: string) => apiRequest(`/attendees/reminders/${id}`, { method: "DELETE", auth: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendee-reminders"] });
      toast({ title: "Reminder removed" });
    },
    onError: (e: Error) => toast({ title: "Could not remove reminder", description: e.message, variant: "destructive" })
  });

  const toggleBookmark = (sessionId: string) => {
    if (isAttendee && effectiveExpoId) {
      const existing = bookmarkIdFor(sessionId);
      if (existing) removeBookmark.mutate(existing);
      else addBookmark.mutate({ expoId: effectiveExpoId, sessionId });
    } else {
      setLocalBookmarked((prev) =>
        prev.includes(sessionId) ? prev.filter((b) => b !== sessionId) : [...prev, sessionId]
      );
    }
  };

  const bookmarkedSessions = isAttendee
    ? sessions.filter((s) => bookmarksForExpo.some((b) => b.sessionId === s._id))
    : sessions.filter((s) => localBookmarked.includes(s._id));

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold">Event Schedule</h1>
          <p className="text-muted-foreground mt-2">
            {currentExpo ? `${currentExpo.title} · ${new Date(currentExpo.date).toLocaleDateString()}` : "Select an expo"}
          </p>
        </div>

        {expos.length > 1 && (
          <div className="mb-6">
            <label className="text-sm font-medium mb-2 block">Select Expo</label>
            <select
              value={effectiveExpoId ?? ""}
              onChange={(e) => setSelectedExpoId(e.target.value || null)}
              className="w-full max-w-md rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {expos.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.title} — {new Date(e.date).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>
        )}

        {effectiveExpoId && (
          <div className="flex flex-wrap gap-3 mb-6">
            <Link to={`/events/${effectiveExpoId}`} className="text-sm text-primary hover:underline">
              Event details
            </Link>
            <Link to={`/events/${effectiveExpoId}/exhibitors`} className="text-sm text-primary hover:underline">
              Exhibitors
            </Link>
            <Link to={`/events/${effectiveExpoId}/floor-plan`} className="text-sm text-primary hover:underline">
              Floor plan
            </Link>
          </div>
        )}

        {bookmarkedSessions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 rounded-xl bg-primary/5 border border-primary/20"
          >
            <h3 className="font-display font-semibold text-primary mb-3 flex items-center gap-2">
              <BookmarkCheck size={18} /> Your Bookmarked Sessions ({bookmarkedSessions.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {bookmarkedSessions.map((s) => (
                <span
                  key={s._id}
                  className="text-xs px-3 py-1.5 rounded-lg bg-card border border-border flex items-center gap-2"
                >
                  <Clock size={10} /> {formatDate(s.startTime)} {formatTime(s.startTime)} — {s.title}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        <div className="relative max-w-md mb-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search sessions or speakers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="space-y-4">
          {!effectiveExpoId && (
            <div className="text-center py-12 text-muted-foreground">No expo selected. Publish an expo to see its schedule.</div>
          )}
          {effectiveExpoId && isLoading && (
            <div className="text-center py-12 text-muted-foreground">Loading schedule...</div>
          )}
          {effectiveExpoId && !isLoading && filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">No sessions for this expo yet.</div>
          )}
          {filtered.map((session, i) => {
            const attendees = session.attendees?.length ?? 0;
            const capacity = session.capacity ?? 0;
            const pct = capacity ? Math.round((attendees / capacity) * 100) : 0;
            const registered = isRegistered(session);
            const full = capacity > 0 && attendees >= capacity;
            return (
              <motion.div
                key={session._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <div className="md:w-36 shrink-0">
                    <div className="text-xs text-primary font-medium">{formatDate(session.startTime)}</div>
                    <div className="text-sm font-medium mt-0.5">
                      {formatTime(session.startTime)} – {formatTime(session.endTime)}
                    </div>
                    {session.location && (
                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin size={10} /> {session.location}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {capacity > 0 && (
                        <span className="text-xs text-muted-foreground">
                          <Users size={10} className="inline mr-1" />
                          {attendees}/{capacity}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold mb-1">{session.title}</h3>
                    {session.description && (
                      <p className="text-sm text-muted-foreground mb-2">{session.description}</p>
                    )}
                    {session.speaker && (
                      <div className="text-sm">
                        <span className="font-medium">{session.speaker}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      variant={isBookmarked(session._id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleBookmark(session._id)}
                      className="gap-1.5"
                    >
                      {isBookmarked(session._id) ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      {isBookmarked(session._id) ? "Saved" : "Save"}
                    </Button>
                    {isAttendee && effectiveExpoId && (
                      <>
                        {registered ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => unregisterSession.mutate({ expoId: effectiveExpoId, sessionId: session._id })}
                            disabled={unregisterSession.isPending}
                            className="gap-1.5"
                          >
                            <UserMinus size={14} /> Unregister
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => registerSession.mutate({ expoId: effectiveExpoId, sessionId: session._id })}
                            disabled={full || registerSession.isPending}
                            className="gap-1.5"
                          >
                            <UserPlus size={14} /> Register
                          </Button>
                        )}
                        {isReminderSet(session._id) ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const id = reminderIdFor(session._id);
                              if (id) removeReminder.mutate(id);
                            }}
                            disabled={removeReminder.isPending}
                            className="gap-1.5"
                          >
                            <BellOff size={14} /> Reminder on
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => addReminder.mutate({ expoId: effectiveExpoId, sessionId: session._id })}
                            disabled={addReminder.isPending}
                            className="gap-1.5"
                          >
                            <Bell size={14} /> Remind
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {capacity > 0 && (
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">{pct}% full</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Schedule;
