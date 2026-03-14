import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Calendar, Users, MapPin, BarChart3, MessageSquare, Settings, LogOut, Menu, X, UserCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearAuth, getCurrentUser } from "@/lib/auth";

interface DashboardLayoutProps {
  role: "admin" | "organizer" | "exhibitor" | "attendee";
}

const adminLinks = [
  { icon: LayoutDashboard, label: "Overview", href: "/admin" },
  { icon: UserCheck, label: "Organizer Requests", href: "/admin/organizer-requests" },
  { icon: Calendar, label: "Expos", href: "/admin/expos" },
  { icon: Users, label: "Exhibitors", href: "/admin/exhibitors" },
  { icon: MapPin, label: "Floor Plans", href: "/admin/floorplans" },
  { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

const organizerLinks = [
  { icon: LayoutDashboard, label: "Overview", href: "/organizer" },
  { icon: Calendar, label: "Expo Management", href: "/organizer/expos" },
  { icon: Users, label: "Exhibitor Management", href: "/organizer/exhibitors" },
  { icon: Clock, label: "Schedule Management", href: "/organizer/schedule" },
  { icon: BarChart3, label: "Analytics & Reports", href: "/organizer/analytics" },
  { icon: Settings, label: "Settings", href: "/organizer/settings" },
];

const exhibitorLinks = [
  { icon: LayoutDashboard, label: "Overview", href: "/exhibitor" },
  { icon: MapPin, label: "My Booth", href: "/exhibitor/booth" },
  { icon: Calendar, label: "Events", href: "/exhibitor/events" },
  { icon: MessageSquare, label: "Messages", href: "/exhibitor/messages" },
  { icon: Settings, label: "Profile", href: "/exhibitor/profile" },
];

const attendeeLinks = [
  { icon: LayoutDashboard, label: "Overview", href: "/attendee" },
  { icon: Calendar, label: "Events", href: "/events" },
  { icon: Clock, label: "Schedule", href: "/schedule" },
  { icon: Users, label: "Exhibitors", href: "/events" },
  { icon: MessageSquare, label: "Messages", href: "/attendee/messages" },
];

const DashboardLayout = ({ role }: DashboardLayoutProps) => {
  const location = useLocation();
  const currentUser = getCurrentUser();
  const links =
    role === "admin"
      ? adminLinks
      : role === "organizer"
        ? organizerLinks
        : role === "attendee"
        ? attendeeLinks
        : exhibitorLinks;
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => {
    clearAuth();
    setMobileOpen(false);
    navigate("/");
  };

  const sidebarContent = (
    <>
      <Link to="/" className="flex items-center gap-2 mb-10" onClick={() => setMobileOpen(false)}>
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <span className="font-display font-bold text-primary-foreground text-xs">ES</span>
        </div>
        <span className="font-display text-lg font-bold">
          Event<span className="text-primary">Sphere</span>
        </span>
      </Link>

      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
        {role === "admin" ? "Admin" : role === "organizer" ? "Organizer" : role === "attendee" ? "Attendee" : "Exhibitor"}
      </div>

      <nav className="flex-1 space-y-1">
        {links.map((link) => {
          const isActive = location.pathname === link.href;
          return (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleSignOut}
        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors mt-4 w-full text-left"
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card p-6">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-card border-b border-border flex items-center px-4">
        <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)}>
          <Menu size={20} />
        </Button>
        <Link to="/" className="flex items-center gap-2 ml-3">
          <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
            <span className="font-display font-bold text-primary-foreground text-[10px]">ES</span>
          </div>
          <span className="font-display text-base font-bold">
            Event<span className="text-primary">Sphere</span>
          </span>
        </Link>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-card border-r border-border p-6 flex flex-col animate-slide-in">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} />
            </Button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-auto md:pt-0 pt-14">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
