import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, ShoppingCart, TrendingUp, PiggyBank } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { Card, StatCard, Badge } from "../components/UI.jsx";

const fmt = (n) => `UGX ${Number(n || 0).toFixed(2)}`;

export default function Dashboard() {
  const { user, refresh } = useAuth();
  const [tx, setTx] = useState([]);
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState({ daily: [], totals: { deposits: 0, spending: 0, savings: 0 } });

  useEffect(() => {
    refresh();
    api.get("/transactions/me").then((r) => setTx(r.data));
    api.get("/orders?mine=true").then((r) => setOrders(r.data));
    api.get("/analytics/me").then((r) => setAnalytics(r.data));
    // eslint-disable-next-line
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Wallet} label="Current balance" value={fmt(user?.balance)} color="brand" />
        <StatCard icon={TrendingUp} label="30d deposits" value={fmt(analytics.totals.deposits)} color="accent" />
        <StatCard icon={ShoppingCart} label="30d spending" value={fmt(analytics.totals.spending)} color="orange" />
        <StatCard icon={PiggyBank} label="Net savings" value={fmt(analytics.totals.savings)} color="brand" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Spending trend (30d)</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={analytics.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="spending" stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold mb-4">Deposits vs spending</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={analytics.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip /><Legend />
                <Bar dataKey="deposits" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="spending" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Recent transactions</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {tx.slice(0, 8).map((t) => (
              <div key={t.id} className="flex justify-between py-2 text-sm">
                <div>
                  <div className="font-medium">{t.type}</div>
                  <div className="text-xs text-gray-500">{new Date(t.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className={t.type === "Deposit" ? "text-brand-700" : "text-orange-600"}>
                    {t.type === "Deposit" ? "+" : "-"}{fmt(t.amount)}
                  </div>
                  <div className="text-xs text-gray-500">Bal {fmt(t.balance_after)}</div>
                </div>
              </div>
            ))}
            {tx.length === 0 && <div className="text-sm text-gray-500 py-3">No transactions yet.</div>}
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Recent orders</h3>
            <Link className="btn-accent" to="/orders/new">New order</Link>
          </div>
          <div className="divide-y divide-gray-100">
            {orders.slice(0, 8).map((o) => (
              <div key={o.id} className="flex justify-between py-2 text-sm">
                <div>
                  <div className="font-medium">#{o.id} · {o.order_type}</div>
                  <div className="text-xs text-gray-500">{new Date(o.created_at).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div>{fmt(o.total_amount)}</div>
                  <Badge color={o.status === "Approved" ? "green" : o.status === "Rejected" ? "red" : "orange"}>
                    {o.status}
                  </Badge>
                </div>
              </div>
            ))}
            {orders.length === 0 && <div className="text-sm text-gray-500 py-3">No orders yet.</div>}
          </div>
        </Card>
      </div>
    </div>
  );
}
