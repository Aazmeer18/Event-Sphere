import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Calendar, MapPin, Users, Edit, Trash2, Eye, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Booth {
  _id: string;
  label: string;
  location?: string;
  size?: string;
  price?: number;
  status?: string;
}

interface Expo {
  _id: string;
  title: string;
  description?: string;
  date: string;
  location: string;
  theme?: string;
  isPublished?: boolean;
  booths?: Booth[];
}

const Expos = () => {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [theme, setTheme] = useState("");
  const [description, setDescription] = useState("");
  const [editingExpo, setEditingExpo] = useState<Expo | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Expo | null>(null);
  const [manageBoothsExpo, setManageBoothsExpo] = useState<Expo | null>(null);
  const [boothLabel, setBoothLabel] = useState("");
  const [boothLocation, setBoothLocation] = useState("");
  const [boothSize, setBoothSize] = useState("");
  const [boothPrice, setBoothPrice] = useState("");
  const [editingBooth, setEditingBooth] = useState<{ expo: Expo; booth: Booth } | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const currentUser = getCurrentUser();

  const openEdit = (expo: Expo) => {
    setEditingExpo(expo);
  };

  const updateExpo = useMutation({
    mutationFn: (payload: { id: string; body: Partial<Expo> }) =>
      apiRequest<Expo>(`/expos/${payload.id}`, {
        method: "PUT",
        auth: true,
        body: payload.body
      }),
    onSuccess: () => {
      toast({ title: "Expo updated" });
      setEditingExpo(null);
      queryClient.invalidateQueries({ queryKey: ["expos-manage"] });
    },
    onError: (error: any) => {
      toast({ title: "Update failed", description: error?.message, variant: "destructive" });
    }
  });

  const deleteExpo = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/expos/${id}`, { method: "DELETE", auth: true }),
    onSuccess: () => {
      toast({ title: "Expo deleted", variant: "destructive" });
      setDeleteConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["expos-manage"] });
    },
    onError: (error: any) => {
      toast({ title: "Delete failed", description: error?.message, variant: "destructive" });
    }
  });

  const addBooth = useMutation({
    mutationFn: ({ expoId, body }: { expoId: string; body: { label: string; location?: string; size?: string; price?: number } }) =>
      apiRequest<Booth>(`/expos/${expoId}/booths`, { method: "POST", auth: true, body }),
    onSuccess: (_, { expoId }) => {
      toast({ title: "Booth added" });
      setBoothLabel("");
      setBoothLocation("");
      setBoothSize("");
      setBoothPrice("");
      queryClient.invalidateQueries({ queryKey: ["expos-manage"] });
    },
    onError: (error: any) => toast({ title: "Add booth failed", description: error?.message, variant: "destructive" })
  });

  const updateBooth = useMutation({
    mutationFn: ({ expoId, boothId, body }: { expoId: string; boothId: string; body: Partial<Booth> }) =>
      apiRequest<Booth>(`/expos/${expoId}/booths/${boothId}`, { method: "PUT", auth: true, body }),
    onSuccess: () => {
      toast({ title: "Booth updated" });
      setEditingBooth(null);
      queryClient.invalidateQueries({ queryKey: ["expos-manage"] });
    },
    onError: (error: any) => toast({ title: "Update booth failed", description: error?.message, variant: "destructive" })
  });

  const { data: expos, isLoading } = useQuery<Expo[]>({
    queryKey: ["expos-manage"],
    queryFn: () => apiRequest<Expo[]>("/expos/manage", { auth: true })
  });

  const createExpo = useMutation({
    mutationFn: () =>
      apiRequest<Expo>("/expos", {
        method: "POST",
        auth: true,
        body: {
          title,
          description,
          location,
          date,
          theme
        }
      }),
    onSuccess: () => {
      toast({
        title: "Expo created",
        description: "Your expo has been created successfully."
      });
      setShowForm(false);
      setTitle("");
      setLocation("");
      setDate("");
      setTheme("");
      setDescription("");
      queryClient.invalidateQueries({ queryKey: ["expos-manage"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create expo",
        description: error?.message ?? "Please try again.",
        variant: "destructive"
      });
    }
  });

  if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "organizer")) {
    return (
      <div className="p-6 md:p-8 max-w-3xl">
        <h1 className="font-display text-2xl md:text-3xl font-bold mb-3">Expo Management</h1>
        <p className="text-muted-foreground mb-4">
          You need to be signed in as an organizer or admin to manage expos.
        </p>
        <Button onClick={() => navigate("/auth?mode=login")}>Go to Sign In</Button>
      </div>
    );
  }

  const handleCreateExpo = (e: FormEvent) => {
    e.preventDefault();
    if (createExpo.isPending) return;
    if (!title || !location || !date) {
      toast({
        title: "Missing information",
        description: "Title, date and location are required.",
        variant: "destructive"
      });
      return;
    }
    createExpo.mutate();
  };

  const filtered = (expos ?? []).filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Expo Management</h1>
          <p className="text-muted-foreground mt-1">Create and manage your expo events</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus size={16} className="mr-2" />
          New Expo
        </Button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-6 rounded-xl bg-card border border-border"
        >
          <h3 className="font-display text-lg font-semibold mb-4">Create New Expo</h3>
          <form onSubmit={handleCreateExpo}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Expo Name"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <Input
                type="date"
                placeholder="Date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <Input
                placeholder="Theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              />
            </div>
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-4 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[80px]"
            />
            <div className="flex gap-3 mt-4">
              <Button type="submit" disabled={createExpo.isPending}>
                {createExpo.isPending ? "Creating..." : "Create Expo"}
              </Button>
              <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search expos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-4">
        {isLoading && <div className="text-sm text-muted-foreground">Loading expos...</div>}
        {!isLoading && filtered.length === 0 && (
          <div className="text-sm text-muted-foreground">No expos found.</div>
        )}
        {filtered.map((expo, i) => (
          <motion.div
            key={expo._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-5 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-display text-lg font-semibold">{expo.title}</h3>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium ${
                      expo.isPublished ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {expo.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {expo.description || "No description provided."}
                </p>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} /> {new Date(expo.date).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} /> {expo.location}
                  </span>
                  {expo.theme && (
                    <span className="flex items-center gap-1.5">
                      <Users size={14} /> Theme: {expo.theme}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex gap-1 ml-2">
                  <Button variant="ghost" size="icon" onClick={() => setManageBoothsExpo(expo)} title="Manage booths">
                    <LayoutGrid size={16} />
                  </Button>
                  <Button variant="ghost" size="icon" asChild>
                    <Link to={`/schedule?expoId=${expo._id}`}>
                      <Eye size={16} />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(expo)}>
                    <Edit size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => setDeleteConfirm(expo)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editingExpo} onOpenChange={(open) => !open && setEditingExpo(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Expo</DialogTitle>
          </DialogHeader>
          {editingExpo && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const t = (name: string) => (form.querySelector(`[name="${name}"]`) as HTMLInputElement)?.value;
                updateExpo.mutate({
                  id: editingExpo._id,
                  body: {
                    title: t("edit-title"),
                    description: t("edit-description") || undefined,
                    location: t("edit-location"),
                    date: t("edit-date"),
                    theme: t("edit-theme") || undefined
                  }
                });
              }}
              className="space-y-4"
            >
              <Input name="edit-title" defaultValue={editingExpo.title} placeholder="Title" required />
              <Input name="edit-location" defaultValue={editingExpo.location} placeholder="Location" required />
              <Input name="edit-date" type="date" defaultValue={editingExpo.date.slice(0, 10)} required />
              <Input name="edit-theme" defaultValue={editingExpo.theme ?? ""} placeholder="Theme" />
              <textarea
                name="edit-description"
                defaultValue={editingExpo.description ?? ""}
                placeholder="Description"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]"
              />
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setEditingExpo(null)}>Cancel</Button>
                <Button type="submit" disabled={updateExpo.isPending}>
                  {updateExpo.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete expo?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &quot;{deleteConfirm?.title}&quot;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteConfirm && deleteExpo.mutate(deleteConfirm._id)}
            >
              {deleteExpo.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Manage booths dialog */}
      <Dialog open={!!manageBoothsExpo} onOpenChange={(open) => !open && (setManageBoothsExpo(null), setEditingBooth(null))}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Booth spaces — {manageBoothsExpo?.title}</DialogTitle>
          </DialogHeader>
          {manageBoothsExpo && (() => {
            const expo = expos?.find((e) => e._id === manageBoothsExpo._id) ?? manageBoothsExpo;
            const booths = expo.booths ?? [];
            return (
            <>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {booths.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No booths yet. Add one below.</p>
                ) : (
                  booths.map((b) => (
                    <div key={b._id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                      <div>
                        <span className="font-medium">{b.label}</span>
                        {b.location && <span className="text-muted-foreground ml-2">· {b.location}</span>}
                        {b.size && <span className="text-muted-foreground ml-2">· {b.size}</span>}
                        {b.price != null && <span className="ml-2">${b.price}</span>}
                        {b.status && <span className="ml-2 text-xs px-2 py-0.5 rounded bg-muted">{b.status}</span>}
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setEditingBooth({ expo, booth: b })}>
                        <Edit size={14} />
                      </Button>
                    </div>
                  ))
                )}
              </div>
              <form
                className="space-y-2 pt-2 border-t"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!boothLabel.trim()) return;
                  addBooth.mutate({
                    expoId: expo._id,
                    body: {
                      label: boothLabel.trim(),
                      location: boothLocation.trim() || undefined,
                      size: boothSize.trim() || undefined,
                      price: boothPrice ? parseFloat(boothPrice) : undefined
                    }
                  });
                }}
              >
                <p className="text-sm font-medium">Add booth</p>
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Label *" value={boothLabel} onChange={(e) => setBoothLabel(e.target.value)} required />
                  <Input placeholder="Location" value={boothLocation} onChange={(e) => setBoothLocation(e.target.value)} />
                  <Input placeholder="Size" value={boothSize} onChange={(e) => setBoothSize(e.target.value)} />
                  <Input type="number" placeholder="Price" value={boothPrice} onChange={(e) => setBoothPrice(e.target.value)} />
                </div>
                <Button type="submit" size="sm" disabled={addBooth.isPending}>{addBooth.isPending ? "Adding..." : "Add booth"}</Button>
              </form>
            </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Edit booth dialog */}
      <Dialog open={!!editingBooth} onOpenChange={(open) => !open && setEditingBooth(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit booth</DialogTitle></DialogHeader>
          {editingBooth && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const g = (n: string) => (form.querySelector(`[name="${n}"]`) as HTMLInputElement)?.value;
                updateBooth.mutate({
                  expoId: editingBooth.expo._id,
                  boothId: editingBooth.booth._id,
                  body: {
                    label: g("eb-label"),
                    location: g("eb-loc") || undefined,
                    size: g("eb-size") || undefined,
                    price: g("eb-price") ? parseFloat(g("eb-price")) : undefined
                  }
                });
              }}
              className="space-y-4"
            >
              <Input name="eb-label" defaultValue={editingBooth.booth.label} placeholder="Label" required />
              <Input name="eb-loc" defaultValue={editingBooth.booth.location ?? ""} placeholder="Location" />
              <Input name="eb-size" defaultValue={editingBooth.booth.size ?? ""} placeholder="Size" />
              <Input name="eb-price" type="number" defaultValue={editingBooth.booth.price ?? ""} placeholder="Price" />
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setEditingBooth(null)}>Cancel</Button>
                <Button type="submit" disabled={updateBooth.isPending}>Save</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Expos;
