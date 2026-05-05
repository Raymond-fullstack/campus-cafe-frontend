import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ShoppingCart, Utensils, Carrot, Users as UsersIcon,
  UserCog, LogOut, Coffee,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_NAV = {
  user: [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/orders/new", label: "New Order", icon: ShoppingCart },
    { to: "/orders", label: "My Orders", icon: ShoppingCart },
    { to: "/meals", label: "Meals", icon: Utensils },
  ],
  cashier: [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/orders", label: "Orders", icon: ShoppingCart },
    { to: "/meals", label: "Meals", icon: Utensils },
  ],
  manager: [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/orders", label: "Orders", icon: ShoppingCart },
    { to: "/meals", label: "Meals", icon: Utensils },
    { to: "/food-items", label: "Food Items", icon: Carrot },
    { to: "/users", label: "Users", icon: UsersIcon },
    { to: "/staff", label: "Staff", icon: UserCog },
  ],
  super_admin: [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/orders", label: "Orders", icon: ShoppingCart },
    { to: "/meals", label: "Meals", icon: Utensils },
    { to: "/food-items", label: "Food Items", icon: Carrot },
    { to: "/users", label: "Users", icon: UsersIcon },
    { to: "/staff", label: "Staff", icon: UserCog },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const items = ROLE_NAV[user?.role] || [];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="h-16 flex items-center gap-2 px-5 border-b border-gray-100">
        <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center">
          <Coffee size={20} />
        </div>
        <div>
          <div className="font-semibold text-gray-900">Cafeteria</div>
          <div className="text-xs text-gray-500">Account System</div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {items.map((it) => (
          <NavLink
            key={it.to} to={it.to} end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                isActive ? "bg-brand-50 text-brand-700 font-medium" : "text-gray-600 hover:bg-gray-50"
              }`
            }
          >
            <it.icon size={18} className="text-accent-500" />
            {it.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <button
          onClick={() => { logout(); nav("/login"); }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
