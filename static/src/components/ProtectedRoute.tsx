import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import React from "react";

type Props = { children: React.ReactElement };

export default function ProtectedRoute({ children }: Props) {
  const { isAuthenticated, isLoading } = useAuth();

  // While Auth0 is still checking the session, render nothing.
  //   if (isLoading) return null;
  if (isLoading) {
    // <— you will SEE this if the Auth0 SDK is still checking the session
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="animate-pulse text-lg text-gray-600">Auth check…</span>
      </div>
    );
  }

  // Gate-keep: if not logged in, bounce to /login.
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
