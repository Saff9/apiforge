import { Navigate } from "react-router-dom";

import { useAuth } from "../../app/AuthProvider";
import LoadingScreen from "./LoadingScreen";

export default function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/vault" replace />;
  return children;
}
