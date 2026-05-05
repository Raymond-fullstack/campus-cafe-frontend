import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { ToastProvider } from "./components/UI.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import Orders from "./pages/Orders.jsx";
import NewOrder from "./pages/NewOrder.jsx";
import Meals from "./pages/Meals.jsx";
import FoodItems from "./pages/FoodItems.jsx";
import Users from "./pages/Users.jsx";
import Staff from "./pages/Staff.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";

function Private({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.must_change_password && location.pathname !== "/change-password")
    return <Navigate to="/change-password" replace />;
  if (roles && !roles.includes(user.role) && user.role !== "super_admin")
    return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <ToastProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/change-password" element={<Private><ChangePassword /></Private>} />

        <Route element={<Private><DashboardLayout /></Private>}>
          <Route
            path="/"
            element={
              user && ["super_admin", "manager", "cashier"].includes(user.role)
                ? <AdminDashboard /> : <Dashboard />
            }
          />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/new" element={<Private roles={["user"]}><NewOrder /></Private>} />
          <Route path="/meals" element={<Meals />} />
          <Route path="/food-items" element={<Private roles={["manager"]}><FoodItems /></Private>} />
          <Route path="/users" element={<Private roles={["manager"]}><Users /></Private>} />
          <Route path="/staff" element={<Private roles={["manager"]}><Staff /></Private>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}
