import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, Users, Bookmark, BookmarkCheck, Send, LayoutGrid } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";

interface Expo {
  _id: string;
  title: string;
  date: string;
  location?: string;
  booths?: { _id: string; label: string; location?: string; status?: string }[];
}
interface Session {
  _id: string;
  title: string;
  speaker?: string;
  location?: string;
  startTime: string;
  endTime: string;
  capacity?: number;
  attendees?: string[];
}
interface Application {
  _id: string;
  expo: { _id: string; title?: string };
  status: string;
}

const ExhibitorEvents = () => {
  const [selectedExpoId, setSelectedExpoId] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState<string[]>([]);
  const [applyExpo, setApplyExpo] = useState<Expo | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [products, setProducts] = useState("");
  const [documents, setDocuments] = useState("");
  const [preferredBoothId, setPreferredBoothId] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const user = getCurrentUser();

  const { data: expos = [] } = useQuery<Expo[]>({
    queryKey: ["expos-public"],
    queryFn: () => apiRequest<Expo[]>("/expos")
  });
  const effectiveExpoId = selectedExpoId || expos[0]?._id;
  const { data: sessions = [] } = useQuery<Session[]>({
    queryKey: ["schedule", effectiveExpoId],
    queryFn: () => apiRequest<Session[]>(`/schedule/${effectiveExpoId}`),
    enabled: !!effectiveExpoId
  });
  const { data: expoDetail } = useQuery<Expo>({
    queryKey: ["expo", applyExpo?._id],
    queryFn: () => apiRequest<Expo>(`/expos/${applyExpo!._id}`),
    enabled: !!applyExpo?._id
  });
  const { data: myApplications = [] } = useQuery<Application[]>({
    queryKey: ["exhibitor-my-applications"],
    queryFn: () => apiRequest<Application[]>("/exhibitors/my-applications", { auth: true })
  });

  const applyMutation = useMutation({
    mutationFn: (body: { expoId: string; companyName: string; products?: string; documents?: string[]; preferredBoothId?: string }) =>
      apiRequest("/exhibitors/apply", { method: "POST", auth: true, body: { ...body, documents: body.documents?.length ? body.documents : undefined } }),
    onSuccess: () => {
      toast({ title: "Application submitted" });
      setApplyExpo(null);
      setCompanyName("");
      setProducts("");
      setDocuments("");
      setPreferredBoothId("");
      queryClient.invalidateQueries({ queryKey: ["exhibitor-my-applications"] });
    },
    onError: (e: Error) => toast({ title: "Apply failed", description: e.message, variant: "destructive" })
  });

  const currentExpo = expos.find((e) => e._id === effectiveExpoId);
  const formatTime = (d: string) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const formatDate = (d: string) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const toggleBookmark = (id: string) => setBookmarked((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]));
  const appliedExpoIds = myApplications.map((a) => (typeof a.expo === "object" && a.expo ? a.expo._id : "")).filter(Boolean);
  const applicationByExpo = Object.fromEntries(myApplications.map((a) => [(a.expo as { _id: string })?._id ?? "", a]));

  const openApply = (expo: Expo) => {
    setApplyExpo(expo);
    setCompanyName(user?.companyName ?? "");
    setProducts("");
    setDocuments("");
    setPreferredBoothId("");
  };

  const availableBooths = (expoDetail?.booths ?? []).filter((b) => b.status === "available" || !b.status);

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Events & Apply</h1>
        <p className="text-muted-foreground mt-1">Browse expos, register with company details, and select preferred booth</p>
      </div>

      <div className="mb-6">
        <h2 className="font-display text-lg font-semibold mb-3">Published Expos</h2>
        <div className="space-y-3">
          {expos.length === 0 && <p className="text-muted-foreground">No published expos yet.</p>}
          {expos.map((expo) => {
            const applied = applicationByExpo[expo._id];
            return (
              <motion.div
                key={expo._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-xl bg-card border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-display font-semibold">{expo.title}</h3>
                  <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(expo.date).toLocaleDateString()}</span>
                    {expo.location && <span className="flex items-center gap-1"><MapPin size={14} /> {expo.location}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {applied ? (
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      applied.status === "approved" ? "bg-primary/10 text-primary" : applied.status === "pending" ? "bg-amber-500/10 text-amber-600" : "bg-destructive/10 text-destructive"
                    }`}>
                      {applied.status}
                    </span>
                  ) : (
                    <Button size="sm" onClick={() => openApply(expo)}>
                      <Send size={14} className="mr-2" /> Apply
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => setSelectedExpoId(expo._id)}>Schedule</Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {expos.length > 1 && (
        <div className="mb-6">
          <label className="text-sm font-medium mb-2 block">Select Expo for schedule</label>
          <select
            value={effectiveExpoId ?? ""}
            onChange={(e) => setSelectedExpoId(e.target.value || null)}
            className="w-full max-w-md rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {expos.map((e) => (
              <option key={e._id} value={e._id}>{e.title} — {new Date(e.date).toLocaleDateString()}</option>
            ))}
          </select>
        </div>
      )}

      {currentExpo && (
        <>
          <h2 className="font-display text-lg font-semibold mb-3">Schedule — {currentExpo.title}</h2>
          <div className="space-y-3">
            {sessions.length === 0 && <p className="text-muted-foreground">No sessions for this expo yet.</p>}
            {sessions.map((session, i) => (
              <motion.div
                key={session._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-5 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-display font-semibold mb-1">{session.title}</h3>
                    {session.speaker && <p className="text-sm text-muted-foreground mb-2">{session.speaker}</p>}
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(session.startTime)} {formatTime(session.startTime)} – {formatTime(session.endTime)}</span>
                      {session.location && <span className="flex items-center gap-1"><MapPin size={12} /> {session.location}</span>}
                      {session.capacity != null && <span className="flex items-center gap-1"><Users size={12} /> {(session.attendees?.length ?? 0)} / {session.capacity}</span>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => toggleBookmark(session._id)} className={bookmarked.includes(session._id) ? "text-primary" : "text-muted-foreground"}>
                    {bookmarked.includes(session._id) ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      <Dialog open={!!applyExpo} onOpenChange={(open) => !open && setApplyExpo(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Apply to expo — {applyExpo?.title}</DialogTitle>
          </DialogHeader>
          {applyExpo && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!companyName.trim()) {
                  toast({ title: "Company name required", variant: "destructive" });
                  return;
                }
                const docList = documents.trim() ? documents.split(/[\n,]+/).map((d) => d.trim()).filter(Boolean) : undefined;
                applyMutation.mutate({
                  expoId: applyExpo._id,
                  companyName: companyName.trim(),
                  products: products.trim() || undefined,
                  documents: docList,
                  preferredBoothId: preferredBoothId || undefined
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-sm font-medium mb-1.5 block">Company name *</label>
                <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Products / services</label>
                <textarea value={products} onChange={(e) => setProducts(e.target.value)} placeholder="Describe products or services" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Document links (optional)</label>
                <textarea value={documents} onChange={(e) => setDocuments(e.target.value)} placeholder="One URL per line or comma-separated" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[60px]" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block flex items-center gap-1"><LayoutGrid size={14} /> Preferred booth (optional)</label>
                <select
                  value={preferredBoothId}
                  onChange={(e) => setPreferredBoothId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">— Select —</option>
                  {availableBooths.map((b) => (
                    <option key={b._id} value={b._id}>{b.label}{b.location ? ` · ${b.location}` : ""}</option>
                  ))}
                  {(expoDetail && availableBooths.length === 0) && <option value="">No available booths</option>}
                </select>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setApplyExpo(null)}>Cancel</Button>
                <Button type="submit" disabled={applyMutation.isPending}>{applyMutation.isPending ? "Submitting..." : "Submit application"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExhibitorEvents;
