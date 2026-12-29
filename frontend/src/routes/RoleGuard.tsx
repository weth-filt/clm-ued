import type { ReactNode } from "react";

import { Navigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import {
  ROLE_HOME,
  type UserRole,
} from "../constants/roles";

import ProtectedRoute from "./ProtectedRoute";

export default function RoleGuard({
  role,
  children,
  allowDemo = false,
}: {
  role: UserRole;
  children: ReactNode;
  allowDemo?: boolean;
}) {
  const { user } = useAuth();

  if (user && user.role !== role) {
    return (
      <Navigate
        to={ROLE_HOME[user.role]}
        replace
      />
    );
  }

  return (
    <ProtectedRoute allowDemo={allowDemo}>
      {children}
    </ProtectedRoute>
  );
}