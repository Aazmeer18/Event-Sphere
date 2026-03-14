import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Package, Calendar, Edit, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface MyBooth {
  expo: { _id: string; title: string; date: string; location?: string };
  booth: {
    _id: string;
    label: string;
    location?: string;
    size?: string;
    status: string;
    productsDescription?: string;
    staffInfo?: string;
  };
}

const Booth = () => {
  const [editingBooth, setEditingBooth] = useState<MyBooth | null>(null);
  const [productsDescription, setProductsDescription] = useState("");
  const [staffInfo, setStaffInfo] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: myBooths = [], isLoading } = useQuery<MyBooth[]>({
    queryKey: ["exhibitor-my-booths"],
    queryFn: () => apiRequest<MyBooth[]>("/exhibitors/my-booths", { auth: true })
  });

  const updateBooth = useMutation({
    mutationFn: ({ boothId, body }: { boothId: string; body: { productsDescription?: string; staffInfo?: string } }) =>
      apiRequest(`/exhibitors/booth/${boothId}`, { method: "PUT", auth: true, body }),
    onSuccess: () => {
      toast({ title: "Booth details updated" });
      setEditingBooth(null);
      queryClient.invalidateQueries({ queryKey: ["exhibitor-my-booths"] });
    },
    onError: (e: Error) => toast({ title: "Update failed", description: e.message, variant: "destructive" })
  });

  const openEdit = (item: MyBooth) => {
    setEditingBooth(item);
    setProductsDescription(item.booth.productsDescription ?? "");
    setStaffInfo(item.booth.staffInfo ?? "");
  };

  if (isLoading) return <div className="p-6 md:p-8 max-w-5xl"><p className="text-muted-foreground">Loading...</p></div>;
  if (myBooths.length === 0) {
    return (
      <div className="p-6 md:p-8 max-w-5xl">
        <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">My Booth</h1>
        <p className="text-muted-foreground mb-6">You do not have an assigned booth yet.</p>
        <div className="rounded-xl bg-card border border-border p-8 text-center">
          <Package size={48} className="mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">Apply to an expo from Events. Once approved, your booth will appear here. You can view available booths when applying.</p>
          <Button asChild><Link to="/exhibitor/events">Browse expos & apply</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">My Booth(s)</h1>
        <p className="text-muted-foreground mt-1">Manage booth details: products/services and staff information</p>
      </div>
      <div className="space-y-6">
        {myBooths.map((item) => (
          <motion.div
            key={item.booth._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-card border border-border p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-primary" />
                <span className="font-display text-lg font-semibold">Booth {item.booth.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-3 py-1 rounded-full font-medium bg-primary/10 text-primary capitalize">{item.booth.status}</span>
                <Button variant="ghost" size="sm" onClick={() => openEdit(item)}><Edit size={14} /></Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{item.expo.title} · {item.expo.location}</p>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar size={14} /><span>{new Date(item.expo.date).toLocaleDateString()}</span>
              </div>
              {item.booth.location && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin size={14} /><span>{item.booth.location}</span>
                </div>
              )}
              {item.booth.size && <div className="text-muted-foreground">Size: {item.booth.size}</div>}
            </div>
            {item.booth.productsDescription && (
              <div className="mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Products / services</p>
                <p className="text-sm">{item.booth.productsDescription}</p>
              </div>
            )}
            {item.booth.staffInfo && (
              <div className="mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase mb-1 flex items-center gap-1"><Users size={12} /> Staff info</p>
                <p className="text-sm">{item.booth.staffInfo}</p>
              </div>
            )}
            {!item.booth.productsDescription && !item.booth.staffInfo && (
              <p className="text-sm text-muted-foreground mb-3">Add products and staff info using Edit.</p>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link to={`/schedule?expoId=${item.expo._id}`}>View expo schedule</Link>
            </Button>
          </motion.div>
        ))}
      </div>

      <Dialog open={!!editingBooth} onOpenChange={(open) => !open && setEditingBooth(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit booth details — {editingBooth?.booth.label}</DialogTitle>
          </DialogHeader>
          {editingBooth && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateBooth.mutate({
                  boothId: editingBooth.booth._id,
                  body: { productsDescription: productsDescription || undefined, staffInfo: staffInfo || undefined }
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-sm font-medium mb-1.5 block">Products / services showcased</label>
                <textarea
                  value={productsDescription}
                  onChange={(e) => setProductsDescription(e.target.value)}
                  placeholder="Describe what you showcase at this booth"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px]"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Staff information</label>
                <textarea
                  value={staffInfo}
                  onChange={(e) => setStaffInfo(e.target.value)}
                  placeholder="Staff names, roles, or contact at booth"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[60px]"
                />
              </div>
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

export default Booth;
