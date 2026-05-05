import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { Input, LoadingSpinner } from "../components/UI.jsx";

export default function ChangePassword() {
  const { refresh } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ current_password: "", new_password: "" });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(""); setMsg(""); setLoading(true);
    try {
      await api.post("/auth/change-password", form);
      await refresh();
      setMsg("Password updated successfully!");
      setTimeout(() => nav("/"), 2000);
    } catch (e) {
      setErr(e.response?.data?.detail || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
          <div className="text-center mb-8">
            <h2 className="text-xl font-semibold text-gray-900">Change password</h2>
            <p className="text-sm text-gray-500 mt-2">Update your account password.</p>
          </div>

          {err && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg mb-6">
              {err}
            </div>
          )}

          {msg && (
            <div className="text-sm text-green-600 bg-green-50 border border-green-200 p-3 rounded-lg mb-6">
              {msg}
            </div>
          )}

          <form onSubmit={submit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current password</label>
              <Input
                type="password"
                placeholder="Enter current password"
                value={form.current_password}
                onChange={(e) => setForm({ ...form, current_password: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New password</label>
              <Input
                type="password"
                placeholder="Enter new password"
                value={form.new_password}
                onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                required
                minLength={6}
              />
            </div>

            <button
              className="btn-primary w-full justify-center h-11"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  Updating…
                </>
              ) : (
                "Update password"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
