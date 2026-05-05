import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Coffee } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { Input, LoadingSpinner } from "../components/UI.jsx";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(""); setLoading(true);
    try { await login(form.email, form.password); nav("/"); }
    catch (e) { setErr(e.response?.data?.detail || "Login failed"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex bg-gradient-to-br from-brand-600 to-brand-800 p-12 text-white items-center">
        <div>
          <Coffee size={48} />
          <h1 className="mt-6 text-4xl font-bold">Cafeteria Account Management</h1>
          <p className="mt-3 text-brand-100">Track balances, orders, and meals — all in one place.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900">Sign in</h2>
              <p className="text-sm text-gray-500 mt-2">Welcome back. Enter your credentials.</p>
            </div>

            {err && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg mb-6">
                {err}
              </div>
            )}

            <form onSubmit={submit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <Input
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <button
                className="btn-primary w-full justify-center h-11"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="text-center mt-6">
              <span className="text-sm text-gray-500">
                New user?{" "}
                <Link to="/register" className="text-accent-600 font-medium hover:text-accent-700 transition-colors">
                  Create account
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
