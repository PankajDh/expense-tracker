// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Reports from "./pages/Reports";
import TransactionCategories from "./pages/TransactionCategories";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthCallback from "./pages/AuthCallback"; // ✅ add this

export default function App() {
  return (
    <Routes>
      {/* Always start at /login */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upload"
        element={
          <ProtectedRoute>
            <Upload />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/transactions/:statementId"
        element={
          <ProtectedRoute>
            <TransactionCategories />
          </ProtectedRoute>
        }
      />
      {/* Anything unknown -> login (not dashboard) */}
      <Route path="*" element={<Navigate to="/login" replace />} /> {/* ✅ */}
    </Routes>
  );
}
