import { motion } from "framer-motion";
import { UserCheck, Mail, Calendar, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Organizer {
  _id: string;
  name: string;
  email: string;
  companyName?: string;
  companyLocation?: string;
  isApproved?: boolean;
  createdAt: string;
}

const OrganizerRequests = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: organizers = [], isLoading } = useQuery<Organizer[]>({
    queryKey: ["admin-organizers-pending"],
    queryFn: () =>
      apiRequest<Organizer[]>("/admin/organizers?pending=true", { auth: true })
  });

  const approve = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/admin/organizers/${id}/approve`, {
        method: "POST",
        auth: true
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-organizers-pending"] });
      toast({ title: "Organizer approved. They can now log in and access the dashboard." });
    },
    onError: (e: any) => {
      toast({ title: "Failed to approve", description: e?.message, variant: "destructive" });
    }
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Organizer Requests</h1>
        <p className="text-muted-foreground mt-1">
          Approve new organizers so they can access the dashboard and create expos.
        </p>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        {isLoading && (
          <div className="p-5 text-sm text-muted-foreground">Loading...</div>
        )}
        {!isLoading && organizers.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">
            No pending organizer requests.
          </div>
        )}
        {organizers.map((org, i) => (
          <motion.div
            key={org._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border last:border-0 hover:bg-secondary/30"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <UserCheck size={24} className="text-primary" />
              </div>
              <div>
                <div className="font-medium">{org.name}</div>
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail size={14} /> {org.email}
                </div>
                {org.companyName && (
                  <div className="text-sm text-muted-foreground mt-1">
                    {org.companyName}
                    {org.companyLocation ? ` • ${org.companyLocation}` : ""}
                  </div>
                )}
                <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <Calendar size={12} /> {new Date(org.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
            <Button
              onClick={() => approve.mutate(org._id)}
              disabled={approve.isPending}
              className="gap-2"
            >
              <Check size={16} />
              {approve.isPending ? "Approving..." : "Approve"}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default OrganizerRequests;
