import { Navigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "@/lib/auth";

type Role = "admin" | "organizer" | "exhibitor" | "attendee";

interface ProtectedRouteProps {
  role: Role;
  children: React.ReactNode;
}

export const ProtectedRoute = ({ role, children }: ProtectedRouteProps) => {
  const user = getCurrentUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/auth?mode=login" state={{ from: location.pathname }} replace />;
  }

  if (role === "admin") {
    if (user.role !== "admin") {
      return <Navigate to="/" replace />;
    }
  }

  if (role === "organizer") {
    if (user.role !== "organizer") {
      return <Navigate to="/" replace />;
    }
  }

  if (role === "exhibitor") {
    if (user.role !== "exhibitor") {
      return <Navigate to="/" replace />;
    }
  }

  if (role === "attendee") {
    if (user.role !== "attendee") {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};
