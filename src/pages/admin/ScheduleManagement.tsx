import { useState, FormEvent } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, User, Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface Expo {
  _id: string;
  title: string;
  date: string;
  location?: string;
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

const ScheduleManagement = () => {
  const [selectedExpoId, setSelectedExpoId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [deleteSession, setDeleteSession] = useState<{ expoId: string; sessionId: string } | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [capacity, setCapacity] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: expos = [] } = useQuery<Expo[]>({
    queryKey: ["expos-manage"],
    queryFn: () => apiRequest<Expo[]>("/expos/manage", { auth: true })
  });

  const effectiveExpoId = selectedExpoId || expos[0]?._id;

  const { data: sessions = [] } = useQuery<Session[]>({
    queryKey: ["schedule", effectiveExpoId],
    queryFn: () => apiRequest<Session[]>(`/schedule/${effectiveExpoId}`),
    enabled: !!effectiveExpoId
  });

  const createSession = useMutation({
    mutationFn: (body: { title: string; description?: string; speaker?: string; location?: string; startTime: string; endTime: string; capacity?: number }) =>
      apiRequest<Session>(`/schedule/${effectiveExpoId}`, { method: "POST", auth: true, body }),
    onSuccess: () => {
      toast({ title: "Session created" });
      setShowAdd(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ["schedule", effectiveExpoId] });
    },
    onError: (e: any) => toast({ title: "Failed", description: e?.message, variant: "destructive" })
  });

  const updateSession = useMutation({
    mutationFn: ({ sessionId, body }: { sessionId: string; body: Partial<Session> }) =>
      apiRequest<Session>(`/schedule/${effectiveExpoId}/${sessionId}`, { method: "PUT", auth: true, body }),
    onSuccess: () => {
      toast({ title: "Session updated" });
      setEditingSession(null);
      queryClient.invalidateQueries({ queryKey: ["schedule", effectiveExpoId] });
    },
    onError: (e: any) => toast({ title: "Update failed", description: e?.message, variant: "destructive" })
  });

  const deleteSessionMutation = useMutation({
    mutationFn: ({ expoId, sessionId }: { expoId: string; sessionId: string }) =>
      apiRequest(`/schedule/${expoId}/${sessionId}`, { method: "DELETE", auth: true }),
    onSuccess: () => {
      toast({ title: "Session deleted", variant: "destructive" });
      setDeleteSession(null);
      queryClient.invalidateQueries({ queryKey: ["schedule", effectiveExpoId] });
    },
    onError: (e: any) => toast({ title: "Delete failed", description: e?.message, variant: "destructive" })
  });

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSpeaker("");
    setLocation("");
    setStartTime("");
    setEndTime("");
    setCapacity("");
  };

  const currentExpo = expos.find((e) => e._id === effectiveExpoId);

  const formatTime = (d: string) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const formatDate = (d: string) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title || !startTime || !endTime) {
      toast({ title: "Title and times required", variant: "destructive" });
      return;
    }
    createSession.mutate({
      title,
      description: description || undefined,
      speaker: speaker || undefined,
      location: location || undefined,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      capacity: capacity ? parseInt(capacity, 10) : undefined
    });
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Schedule Management</h1>
        <p className="text-muted-foreground mt-1">Create and manage event schedules with time slots and sessions</p>
      </div>

      {expos.length === 0 ? (
        <p className="text-muted-foreground">Create an expo first from Expo Management.</p>
      ) : (
        <>
          <div className="mb-6">
            <label className="text-sm font-medium mb-2 block">Select Expo</label>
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

          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-muted-foreground">{currentExpo?.title}</p>
            <Button onClick={() => { setShowAdd(true); resetForm(); }}>
              <Plus size={16} className="mr-2" /> Add Session
            </Button>
          </div>

          <div className="space-y-3">
            {sessions.length === 0 && !showAdd && (
              <p className="text-muted-foreground py-8 text-center">No sessions yet. Add one above.</p>
            )}
            {sessions.map((s) => (
              <motion.div
                key={s._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-xl bg-card border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold">{s.title}</h3>
                  {s.speaker && <p className="text-sm text-muted-foreground flex items-center gap-1"><User size={12} /> {s.speaker}</p>}
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(s.startTime)} {formatTime(s.startTime)} – {formatTime(s.endTime)}</span>
                    {s.location && <span className="flex items-center gap-1"><MapPin size={12} /> {s.location}</span>}
                    {s.capacity && <span>Capacity: {s.attendees?.length ?? 0}/{s.capacity}</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setEditingSession(s)}><Edit size={16} /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteSession({ expoId: effectiveExpoId!, sessionId: s._id })}><Trash2 size={16} /></Button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Add session dialog */}
          <Dialog open={showAdd} onOpenChange={setShowAdd}>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Session</DialogTitle></DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <Input placeholder="Title *" value={title} onChange={(e) => setTitle(e.target.value)} required />
                <Input placeholder="Speaker" value={speaker} onChange={(e) => setSpeaker(e.target.value)} />
                <Input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground">Start *</label>
                    <Input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">End *</label>
                    <Input type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
                  </div>
                </div>
                <Input type="number" placeholder="Capacity (optional)" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
                <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]" />
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
                  <Button type="submit" disabled={createSession.isPending}>{createSession.isPending ? "Adding..." : "Add Session"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit session dialog */}
          <Dialog open={!!editingSession} onOpenChange={(open) => !open && setEditingSession(null)}>
            <DialogContent>
              <DialogHeader><DialogTitle>Edit Session</DialogTitle></DialogHeader>
              {editingSession && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const g = (n: string) => (form.querySelector(`[name="${n}"]`) as HTMLInputElement)?.value;
                    updateSession.mutate({
                      sessionId: editingSession._id,
                      body: {
                        title: g("edit-title"),
                        description: g("edit-desc") || undefined,
                        speaker: g("edit-speaker") || undefined,
                        location: g("edit-loc") || undefined,
                        startTime: g("edit-start") ? new Date(g("edit-start")).toISOString() : undefined,
                        endTime: g("edit-end") ? new Date(g("edit-end")).toISOString() : undefined,
                        capacity: g("edit-cap") ? parseInt(g("edit-cap"), 10) : undefined
                      }
                    });
                  }}
                  className="space-y-4"
                >
                  <Input name="edit-title" defaultValue={editingSession.title} placeholder="Title" required />
                  <Input name="edit-speaker" defaultValue={editingSession.speaker ?? ""} placeholder="Speaker" />
                  <Input name="edit-loc" defaultValue={editingSession.location ?? ""} placeholder="Location" />
                  <Input name="edit-start" type="datetime-local" defaultValue={editingSession.startTime?.slice(0, 16)} />
                  <Input name="edit-end" type="datetime-local" defaultValue={editingSession.endTime?.slice(0, 16)} />
                  <Input name="edit-cap" type="number" defaultValue={editingSession.capacity ?? ""} placeholder="Capacity" />
                  <textarea name="edit-desc" defaultValue={editingSession.description ?? ""} placeholder="Description" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]" />
                  <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => setEditingSession(null)}>Cancel</Button>
                    <Button type="submit" disabled={updateSession.isPending}>Save</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={!!deleteSession} onOpenChange={(open) => !open && setDeleteSession(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete session?</AlertDialogTitle>
                <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteSession && deleteSessionMutation.mutate(deleteSession)}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
};

export default ScheduleManagement;
