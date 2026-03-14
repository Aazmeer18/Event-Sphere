import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, LayoutGrid, Clock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

interface ExpoDetail {
  _id: string;
  title: string;
  description?: string;
  date: string;
  location: string;
  theme?: string;
  booths?: { _id: string; label?: string; exhibitor?: string }[];
  sessions?: { _id: string }[];
  createdBy?: { name?: string; email?: string };
}

const EventDetail = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const user = getCurrentUser();
  const isAttendee = user?.role === "attendee";

  const { data: expo, isLoading, error } = useQuery<ExpoDetail>({
    queryKey: ["expo", id],
    queryFn: () => apiRequest<ExpoDetail>(`/expos/${id}`),
    enabled: !!id
  });

  const registerExpo = useMutation({
    mutationFn: () => apiRequest(`/attendees/register-expo/${id}`, { method: "POST", auth: true }),
    onSuccess: () => {
      toast({ title: "Registered for event!" });
      queryClient.invalidateQueries({ queryKey: ["attendee-registrations"] });
      queryClient.invalidateQueries({ queryKey: ["expo", id] });
    },
    onError: (e: Error) => toast({ title: "Registration failed", description: e.message, variant: "destructive" })
  });

  if (!id) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-6 pt-28 pb-16 text-center text-muted-foreground">Invalid event.</div>
        <Footer />
      </div>
    );
  }

  if (isLoading || !expo) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-6 pt-28 pb-16 text-muted-foreground">
          {error ? "Event not found." : "Loading..."}
        </div>
        <Footer />
      </div>
    );
  }

  const exhibitorCount = expo.booths?.filter((b) => b.exhibitor).length ?? 0;
  const sessionCount = expo.sessions?.length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-6 pt-28 pb-16">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft size={16} /> Back to events
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-card border border-border p-6 md:p-8 mb-8"
        >
          {expo.theme && (
            <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
              {expo.theme}
            </span>
          )}
          <h1 className="font-display text-3xl md:text-4xl font-bold mt-3 mb-4">{expo.title}</h1>
          <p className="text-muted-foreground leading-relaxed mb-6">
            {expo.description || "No description."}
          </p>
          <div className="flex flex-wrap gap-6 text-muted-foreground mb-6">
            <span className="flex items-center gap-2">
              <Calendar size={18} /> {new Date(expo.date).toLocaleDateString(undefined, { dateStyle: "long" })}
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={18} /> {expo.location}
            </span>
            <span className="flex items-center gap-2">
              <Users size={18} /> {exhibitorCount} exhibitors
            </span>
            <span className="flex items-center gap-2">
              <Clock size={18} /> {sessionCount} sessions
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to={`/schedule?expoId=${expo._id}`}>View Schedule</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to={`/events/${expo._id}/exhibitors`}>
                <Users size={16} className="mr-2" /> Exhibitors
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to={`/events/${expo._id}/floor-plan`}>
                <LayoutGrid size={16} className="mr-2" /> Floor Plan
              </Link>
            </Button>
            {isAttendee && (
              <Button
                onClick={() => registerExpo.mutate()}
                disabled={registerExpo.isPending}
              >
                {registerExpo.isPending ? "Registering..." : "Register for this event"}
              </Button>
            )}
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
};

export default EventDetail;
