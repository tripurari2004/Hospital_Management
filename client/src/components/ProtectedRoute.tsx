import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  children: React.ReactNode;
  allowedRoles?: ("PATIENT" | "DOCTOR" | "ADMIN")[];
}

function ProtectedRoute({ children, allowedRoles }: Props) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "PATIENT")
      return <Navigate to="/patient/dashboard" replace />;
    if (user.role === "DOCTOR")
      return <Navigate to="/doctor/dashboard" replace />;
    if (user.role === "ADMIN")
      return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
