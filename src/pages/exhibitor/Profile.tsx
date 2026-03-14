import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser, saveAuth, getAuth } from "@/lib/auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const user = getCurrentUser();
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [logo, setLogo] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (user) {
      setName(user.name ?? "");
      setCompanyName(user.companyName ?? "");
      setPhone(user.phone ?? "");
      setLogo(user.logo ?? "");
      setCompanyDescription(user.companyDescription ?? "");
    }
  }, [user]);

  const updateProfile = useMutation({
    mutationFn: (body: { name?: string; companyName?: string; phone?: string; logo?: string; companyDescription?: string }) =>
      apiRequest<{ id: string; name: string; email: string; role: string; companyName?: string; phone?: string; logo?: string; companyDescription?: string }>("/auth/profile", { method: "PUT", auth: true, body }),
    onSuccess: (data) => {
      toast({ title: "Profile updated" });
      const auth = getAuth();
      if (auth) {
        saveAuth({
          ...auth,
          user: {
            id: data.id,
            name: data.name,
            email: data.email,
            role: data.role as "exhibitor",
            companyName: data.companyName ?? null,
            phone: data.phone ?? null,
            logo: data.logo ?? null,
            companyDescription: data.companyDescription ?? null
          }
        });
      }
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
    onError: (e: Error) => toast({ title: "Update failed", description: e.message, variant: "destructive" })
  });

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Company Profile</h1>
        <p className="text-muted-foreground mt-1">Update your exhibitor information, logo, and contact details</p>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl bg-card border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Account & Contact</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile.mutate({ name, companyName, phone, logo: logo || undefined, companyDescription: companyDescription || undefined });
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Full Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Email</label>
              <Input value={user?.email ?? ""} readOnly className="bg-muted" />
              <p className="text-xs text-muted-foreground mt-1">Email cannot be changed here.</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Company Name</label>
              <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Contact number" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Logo URL</label>
              <Input value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://..." />
              {logo && (
                <div className="mt-2">
                  <img src={logo} alt="Logo" className="h-16 w-auto object-contain rounded border border-border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                </div>
              )}
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Company description</label>
              <textarea
                value={companyDescription}
                onChange={(e) => setCompanyDescription(e.target.value)}
                placeholder="Brief description of your company"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]"
              />
            </div>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving..." : "Save profile"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
