import { useState, useRef, useEffect } from "react";
import { Bell, ChevronDown, Settings, User as UserIcon, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Header() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const fn = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("click", fn);
    return () => document.removeEventListener("click", fn);
  }, []);

  const initials = (user?.full_name || "U").split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">Welcome, {user?.full_name?.split(" ")[0]}</h1>
        <p className="text-xs text-gray-500 capitalize">{user?.role?.replace("_", " ")}</p>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-gray-100">
          <Bell size={18} className="text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-500" />
        </button>

        <div className="relative" ref={ref}>
          <button onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-100">
            <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-semibold">
              {initials}
            </div>
            <ChevronDown size={16} className="text-gray-500" />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-56 card p-1 z-20">
              <div className="px-3 py-2 border-b border-gray-100">
                <div className="text-sm font-medium text-gray-900">{user?.full_name}</div>
                <div className="text-xs text-gray-500">{user?.email}</div>
              </div>
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 rounded-md">
                <UserIcon size={16} /> Profile settings
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 rounded-md">
                <Settings size={16} /> Account settings
              </button>
              <button onClick={() => { setOpen(false); nav("/change-password"); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 rounded-md">
                <KeyRound size={16} /> Change password
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
