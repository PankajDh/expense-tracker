// src/pages/Login.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import React from 'react';

export default function Login() {
  const { isAuthenticated, isLoading, error, login } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="animate-pulse text-lg text-gray-600">Loading…</span>
      </div>
    );
  }

  // ✅ If already signed in, go to dashboard instead of rendering nothing
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center space-y-4">
        <p className="text-red-600">{String(error)}</p>
        <button
          onClick={login}
          className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          Retry Sign-in
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="rounded-xl bg-white p-10 shadow-lg">
        <h1 className="mb-6 text-center text-2xl font-semibold text-gray-700">
          Sign in to Expense Tracker
        </h1>
        <button
          onClick={login}
          className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-lg font-medium text-white hover:bg-indigo-700"
        >
          Continue with Auth0
        </button>
      </div>
    </div>
  );
}
