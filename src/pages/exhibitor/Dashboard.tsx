import { motion } from "framer-motion";
import { MapPin, Package, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

interface Application {
  _id: string;
  expo: { _id: string; title: string; date: string; location?: string };
  companyName: string;
  status: string;
}

interface MyBooth {
  expo: { _id: string; title: string; date: string; location?: string };
  booth: { _id: string; label: string; location?: string; status: string };
}

const ExhibitorDashboard = () => {
  const user = getCurrentUser();
  const { data: applications = [] } = useQuery<Application[]>({
    queryKey: ["exhibitor-my-applications"],
    queryFn: () => apiRequest<Application[]>("/exhibitors/my-applications", { auth: true })
  });
  const { data: myBooths = [] } = useQuery<MyBooth[]>({
    queryKey: ["exhibitor-my-booths"],
    queryFn: () => apiRequest<MyBooth[]>("/exhibitors/my-booths", { auth: true })
  });
  const approved = applications.filter((a) => a.status === "approved");

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Exhibitor Portal</h1>
          <p className="text-muted-foreground mt-1">Manage your booth and applications</p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/exhibitor/profile">Edit Profile</Link>
        </Button>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-card border border-border p-6 mb-6">
        <div className="flex items-start gap-5">
          <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Package size={28} className="text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold">{user?.companyName || user?.name || "Your Company"}</h2>
            <p className="text-muted-foreground text-sm mt-1">{user?.email}</p>
            <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin size={14} /> {myBooths.length} booth(s) assigned</span>
            </div>
          </div>
          {approved.length > 0 && (
            <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">Approved</span>
          )}
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-xl bg-card border border-border p-6">
          <h3 className="font-display text-lg font-semibold mb-4">My Booths</h3>
          {myBooths.length === 0 ? (
            <p className="text-sm text-muted-foreground mb-4">No booth assigned yet. Apply to an expo from Events.</p>
          ) : (
            <div className="space-y-3">
              {myBooths.map(({ expo, booth }) => (
                <div key={booth._id} className="flex justify-between py-2 border-b border-border last:border-0 items-center">
                  <div>
                    <span className="text-sm font-medium">{booth.label}</span>
                    <span className="text-sm text-muted-foreground"> · {expo.title}</span>
                  </div>
                  <Button variant="ghost" size="sm" asChild><Link to="/exhibitor/booth">View</Link></Button>
                </div>
              ))}
            </div>
          )}
          <Button variant="outline" size="sm" className="mt-4 w-full" asChild><Link to="/exhibitor/events">Browse expos & apply</Link></Button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-xl bg-card border border-border p-6">
          <h3 className="font-display text-lg font-semibold mb-4">My Applications</h3>
          {applications.length === 0 ? (
            <p className="text-sm text-muted-foreground mb-4">You have not applied to any expo yet.</p>
          ) : (
            <div className="space-y-3">
              {applications.slice(0, 5).map((app) => (
                <div key={app._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-muted-foreground" />
                    <span className="text-sm font-medium">{typeof app.expo === "object" && app.expo?.title}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    app.status === "approved" ? "bg-primary/10 text-primary" :
                    app.status === "pending" ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                  }`}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
          <Button variant="outline" size="sm" className="mt-4 w-full" asChild><Link to="/exhibitor/events">View all & apply</Link></Button>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-xl bg-card border border-border p-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold">Messages</h3>
          <Button variant="ghost" size="sm" className="text-primary" asChild><Link to="/exhibitor/messages">View All</Link></Button>
        </div>
        <p className="text-sm text-muted-foreground">No messages yet. Messaging with organizers and attendees will appear here.</p>
      </motion.div>
    </div>
  );
};

export default ExhibitorDashboard;
