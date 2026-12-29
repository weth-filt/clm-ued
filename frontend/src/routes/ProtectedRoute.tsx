import type { ReactNode } from "react";

import { Navigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute({
  children,
  allowDemo = false,
}: {
  children: ReactNode;
  allowDemo?: boolean;
}) {
  const { user, demoMode } = useAuth();

  if (
    !user &&
    !(allowDemo && demoMode)
  ) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}