import { Navigate, Outlet } from "react-router-dom";

export function AdminRoute() {
  const token = localStorage.getItem("token");
  const userData = localStorage.getItem("user");
  let isAdmin = false;

  if (userData) {
    try {
      const user = JSON.parse(userData);
      isAdmin = user?.role === "ADMIN";
    } catch (e) {
      // ignore
    }
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
