import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import LoadingOverlay from "../components/LoadingOverlay";
import AdminLayout from "./components/AdminLayout";
import LoginPage from "./pages/LoginPage";
import adminApi from "./services/adminApi";
import "./admin.css";

export default function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    adminApi("/auth/me")
      .then((p) => setAdmin(p.data))
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false));
  }, []);
  if (loading)
    return (
      <LoadingOverlay active fullscreen message="Đang xác thực tài khoản..." />
    );
  return (
    <Routes>
      <Route
        path="login"
        element={
          admin ? (
            <Navigate to="/admin" replace />
          ) : (
            <LoginPage onLogin={setAdmin} />
          )
        }
      />
      <Route
        path="*"
        element={
          admin ? (
            <AdminLayout admin={admin} onLogout={() => setAdmin(null)} />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />
    </Routes>
  );
}
