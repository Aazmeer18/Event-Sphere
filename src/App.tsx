import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import ExhibitorsList from "./pages/ExhibitorsList";
import FloorPlan from "./pages/FloorPlan";
import Schedule from "./pages/Schedule";
import AdminDashboard from "./pages/admin/Dashboard";
import Expos from "./pages/admin/Expos";
import Exhibitors from "./pages/admin/Exhibitors";
import FloorPlans from "./pages/admin/FloorPlans";
import Analytics from "./pages/admin/Analytics";
import AdminSettings from "./pages/admin/Settings";
import OrganizerRequests from "./pages/admin/OrganizerRequests";
import ScheduleManagement from "./pages/admin/ScheduleManagement";
import ExhibitorDashboard from "./pages/exhibitor/Dashboard";
import Booth from "./pages/exhibitor/Booth";
import ExhibitorEvents from "./pages/exhibitor/ExhibitorEvents";
import Messages from "./pages/exhibitor/Messages";
import Profile from "./pages/exhibitor/Profile";
import AttendeeDashboard from "./pages/attendee/Dashboard";
import AttendeeMessages from "./pages/attendee/Messages";
import DashboardLayout from "./components/DashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/events/:id/exhibitors" element={<ExhibitorsList />} />
          <Route path="/events/:id/floor-plan" element={<FloorPlan />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <DashboardLayout role="admin" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="organizer-requests" element={<OrganizerRequests />} />
            <Route path="expos" element={<Expos />} />
            <Route path="exhibitors" element={<Exhibitors />} />
            <Route path="schedule" element={<ScheduleManagement />} />
            <Route path="floorplans" element={<FloorPlans />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          <Route
            path="/organizer"
            element={
              <ProtectedRoute role="organizer">
                <DashboardLayout role="organizer" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="expos" element={<Expos />} />
            <Route path="exhibitors" element={<Exhibitors />} />
            <Route path="schedule" element={<ScheduleManagement />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          <Route
            path="/exhibitor"
            element={
              <ProtectedRoute role="exhibitor">
                <DashboardLayout role="exhibitor" />
              </ProtectedRoute>
            }
          >
            <Route index element={<ExhibitorDashboard />} />
            <Route path="booth" element={<Booth />} />
            <Route path="events" element={<ExhibitorEvents />} />
            <Route path="messages" element={<Messages />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route
            path="/attendee"
            element={
              <ProtectedRoute role="attendee">
                <DashboardLayout role="attendee" />
              </ProtectedRoute>
            }
          >
            <Route index element={<AttendeeDashboard />} />
            <Route path="messages" element={<AttendeeMessages />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
