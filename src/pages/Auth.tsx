import { FormEvent, useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { saveAuth, getCurrentUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

type UserRole = "attendee" | "exhibitor" | "organizer" | "admin";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "register">(
    searchParams.get("mode") === "register" ? "register" : "login"
  );
  const [role, setRole] = useState<UserRole>("attendee");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyLocation, setCompanyLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // Agar pehle se logged in hai to dashboard pe bhejo, login page mat dikhao
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;
    if (user.role === "admin") {
      navigate("/admin", { replace: true });
    } else if (user.role === "organizer") {
      navigate("/organizer", { replace: true });
    } else if (user.role === "exhibitor") {
      navigate("/exhibitor", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const roles: { value: UserRole; label: string; desc: string }[] = [
    { value: "attendee", label: "Attendee", desc: "Browse & attend events" },
    { value: "exhibitor", label: "Exhibitor", desc: "Showcase your business" },
    { value: "organizer", label: "Organizer", desc: "Create & manage expos" },
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);

      if (
        !email ||
        !password ||
        (mode === "register" && !name) ||
        (mode === "register" && role === "organizer" && (!companyName || !companyLocation))
      ) {
        toast({
          title: "Missing information",
          description: "Please fill in all required fields (including company info for organizers).",
          variant: "destructive"
        });
        return;
      }

      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const isCompanyRole = role === "organizer" || role === "exhibitor";
      const payload =
        mode === "login"
          ? { email, password }
          : {
              name,
              email,
              password,
              role,
              companyName: isCompanyRole ? companyName || undefined : undefined,
              companyLocation: isCompanyRole ? companyLocation || undefined : undefined,
              companyWebsite: isCompanyRole ? companyWebsite || undefined : undefined,
              companyType: isCompanyRole ? companyType || undefined : undefined,
              phone: isCompanyRole ? phone || undefined : undefined,
              companyDescription: isCompanyRole ? companyDescription || undefined : undefined
            };

      const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
      const res = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 403 && data.pendingApproval) {
        toast({
          title: "Pending approval",
          description: data.message ?? "Your account is pending admin approval. You will get access after approval.",
          variant: "destructive"
        });
        return;
      }

      if (!res.ok) {
        toast({
          title: "Authentication failed",
          description: data.message ?? "Something went wrong. Please try again.",
          variant: "destructive"
        });
        return;
      }

      if (res.status === 201 && !data.token && data.message) {
        toast({
          title: "Account created",
          description: data.message
        });
        return;
      }

      const userId =
        typeof data.user?.id === "string"
          ? data.user.id
          : typeof data.user?._id === "string"
            ? data.user._id
            : (data.user as any)?.id?.toString?.() ?? (data.user as any)?._id?.toString?.() ?? "";
      const userPayload = {
        id: userId,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role as UserRole,
        companyName: data.user.companyName ?? null,
        companyLocation: data.user.companyLocation ?? null,
        companyWebsite: data.user.companyWebsite ?? null,
        companyType: data.user.companyType ?? null,
        phone: data.user.phone ?? null,
        logo: (data.user as any)?.logo ?? null,
        companyDescription: (data.user as any)?.companyDescription ?? null
      };
      saveAuth({ token: data.token, user: userPayload });
      const saved = getCurrentUser();
      if (!saved || !saved.id) {
        toast({
          title: "Session could not be saved",
          description: "Please allow storage and try again.",
          variant: "destructive"
        });
        return;
      }
      toast({
        title: mode === "login" ? "Welcome back" : "Account created",
        description: mode === "login" ? "You have successfully signed in." : "Your account has been created successfully."
      });
      if (saved.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (saved.role === "organizer") {
        navigate("/organizer", { replace: true });
      } else if (saved.role === "exhibitor") {
        navigate("/exhibitor", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error: any) {
      toast({
        title: "Authentication failed",
        description: error?.message ?? "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-card relative items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="relative max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-12 transition-colors">
            <ArrowLeft size={16} />
            <span className="text-sm">Back to home</span>
          </Link>
          <div className="flex items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="font-display font-bold text-primary-foreground">ES</span>
            </div>
            <span className="font-display text-2xl font-bold">
              Event<span className="text-primary">Sphere</span>
            </span>
          </div>
          <h2 className="font-display text-4xl font-bold mb-4">
            {mode === "login" ? "Welcome back" : "Join the future of expos"}
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {mode === "login"
              ? "Sign in to manage your events, booths, and connections."
              : "Create your account and start organizing or attending world-class expos."}
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          key={mode}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft size={16} />
              <span className="text-sm">Back</span>
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold mb-2">
            {mode === "login" ? "Sign In" : "Create Account"}
          </h1>
          <p className="text-muted-foreground mb-8">
            {mode === "login"
              ? "Enter your credentials to access your account."
              : "Fill in your details to get started."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <>
                <div>
                  <Label className="text-sm mb-3 block">I am a...</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {roles.map((r) => (
                      <button
                        type="button"
                        key={r.value}
                        onClick={() => setRole(r.value)}
                        className={`p-3 rounded-lg border text-center transition-all ${
                          role === r.value
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border bg-card text-muted-foreground hover:border-muted-foreground"
                        }`}
                      >
                        <div className="font-medium text-sm">{r.label}</div>
                        <div className="text-xs mt-1 opacity-70">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    className="mt-1.5 bg-card"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                {(role === "organizer" || role === "exhibitor") && (
                  <>
                    <div>
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        placeholder="ABC Events Pvt Ltd"
                        className="mt-1.5 bg-card"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="companyLocation">Company Location</Label>
                      <Input
                        id="companyLocation"
                        placeholder="Karachi, Pakistan"
                        className="mt-1.5 bg-card"
                        value={companyLocation}
                        onChange={(e) => setCompanyLocation(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="companyPhone">Company Phone</Label>
                      <Input
                        id="companyPhone"
                        placeholder="+92 300 1234567"
                        className="mt-1.5 bg-card"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="companyWebsite">Company Website</Label>
                      <Input
                        id="companyWebsite"
                        placeholder="https://yourcompany.com"
                        className="mt-1.5 bg-card"
                        value={companyWebsite}
                        onChange={(e) => setCompanyWebsite(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="companyType">Company Type / Industry</Label>
                      <Input
                        id="companyType"
                        placeholder="Event Management, IT, Education, etc."
                        className="mt-1.5 bg-card"
                        value={companyType}
                        onChange={(e) => setCompanyType(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="companyDescription">Short Company Description</Label>
                      <Textarea
                        id="companyDescription"
                        placeholder="Briefly describe your company (what you do, key services, etc.)."
                        className="mt-1.5 bg-card min-h-[80px]"
                        value={companyDescription}
                        onChange={(e) => setCompanyDescription(e.target.value)}
                      />
                    </div>
                  </>
                )}
              </>
            )}

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="mt-1.5 bg-card"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="bg-card pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === "login" && (
              <div className="flex justify-end">
                <button type="button" className="text-sm text-primary hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-primary hover:underline font-medium"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
