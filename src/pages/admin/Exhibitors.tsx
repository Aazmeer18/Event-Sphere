import { useState } from "react";
import { Search, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";

interface Booth {
  _id: string;
  label: string;
  location?: string;
  status?: string;
}

interface Expo {
  _id: string;
  booths?: Booth[];
}

interface Application {
  _id: string;
  expo: { _id: string; title?: string; date?: string; location?: string };
  exhibitor: { _id: string; name?: string; email?: string; companyName?: string };
  companyName: string;
  products?: string;
  status: string;
  createdAt: string;
}

const Exhibitors = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [approveDialog, setApproveDialog] = useState<Application | null>(null);
  const [selectedBoothId, setSelectedBoothId] = useState("");
  const queryClient = useQueryClient();
  const user = getCurrentUser();

  const { data: applications = [], isLoading } = useQuery<Application[]>({
    queryKey: ["exhibitor-applications"],
    queryFn: () => apiRequest<Application[]>("/exhibitors/applications", { auth: true })
  });

  const { data: expos = [] } = useQuery<Expo[]>({
    queryKey: ["expos-manage"],
    queryFn: () => apiRequest<Expo[]>("/expos/manage", { auth: true })
  });

  const decide = useMutation({
    mutationFn: ({ id, status, boothId }: { id: string; status: string; boothId?: string }) =>
      apiRequest(`/exhibitors/applications/${id}/decide`, {
        method: "POST",
        auth: true,
        body: { status, boothId }
      }),
    onSuccess: (_, { status }) => {
      if (status === "approved") setApproveDialog(null);
      setSelectedBoothId("");
      queryClient.invalidateQueries({ queryKey: ["exhibitor-applications"] });
      queryClient.invalidateQueries({ queryKey: ["expos-manage"] });
    }
  });

  const filtered = applications.filter((a) => {
    const ex = a.exhibitor;
    const matchSearch =
      (ex?.companyName ?? a.companyName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (ex?.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (ex?.email ?? "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || a.status.toLowerCase() === filter;
    return matchSearch && matchFilter;
  });

  const pendingCount = applications.filter((a) => a.status === "pending").length;

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Exhibitor Management</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === "admin" ? "All exhibitor applications" : "Applications for your expos"}
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-medium">
            {pendingCount} pending
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search exhibitors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          {["all", "approved", "pending", "rejected"].map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "secondary"}
              size="sm"
              onClick={() => setFilter(f)}
              className="capitalize"
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <th className="p-4">Expo</th>
                <th className="p-4">Company / Contact</th>
                <th className="p-4">Email</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={5} className="p-5 text-muted-foreground">
                    Loading...
                  </td>
                </tr>
              )}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-5 text-muted-foreground">
                    No applications found.
                  </td>
                </tr>
              )}
              {filtered.map((a) => (
                <tr
                  key={a._id}
                  className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                >
                  <td className="p-4">
                    <div className="font-medium">{typeof a.expo === "object" && a.expo?.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {typeof a.expo === "object" && a.expo?.location}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium">{a.companyName}</div>
                    <div className="text-xs text-muted-foreground">
                      {typeof a.exhibitor === "object" && a.exhibitor?.name}
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {typeof a.exhibitor === "object" && a.exhibitor?.email}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        a.status === "approved"
                          ? "bg-primary/10 text-primary"
                          : a.status === "pending"
                            ? "bg-accent/10 text-accent"
                            : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      {a.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-primary"
                            onClick={() => { setApproveDialog(a); setSelectedBoothId(""); }}
                            disabled={decide.isPending}
                          >
                            <Check size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => decide.mutate({ id: a._id, status: "rejected" })}
                            disabled={decide.isPending}
                          >
                            <X size={16} />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!approveDialog} onOpenChange={(open) => !open && (setApproveDialog(null), setSelectedBoothId(""))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve & assign booth</DialogTitle>
          </DialogHeader>
          {approveDialog && (() => {
            const expoId = approveDialog.expo?._id;
            const expo = expos.find((e) => e._id === expoId);
            const availableBooths = (expo?.booths ?? []).filter((b) => b.status === "available" || !b.status);
            return (
              <>
                <p className="text-sm text-muted-foreground">
                  Assign a booth for {approveDialog.companyName} at this expo (optional).
                </p>
                <div>
                  <label className="text-sm font-medium block mb-2">Booth</label>
                  <select
                    value={selectedBoothId}
                    onChange={(e) => setSelectedBoothId(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">— No booth / assign later —</option>
                    {availableBooths.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.label}{b.location ? ` · ${b.location}` : ""}
                      </option>
                    ))}
                    {availableBooths.length === 0 && !expoId && <option value="">No expo data</option>}
                    {availableBooths.length === 0 && expoId && <option value="">No available booths</option>}
                  </select>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setApproveDialog(null)}>Cancel</Button>
                  <Button
                    onClick={() =>
                      decide.mutate({
                        id: approveDialog._id,
                        status: "approved",
                        boothId: selectedBoothId || undefined
                      })
                    }
                    disabled={decide.isPending}
                  >
                    {decide.isPending ? "Saving..." : "Approve"}
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Exhibitors;
