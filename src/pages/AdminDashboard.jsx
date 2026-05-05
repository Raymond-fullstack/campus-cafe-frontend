import { useEffect, useState } from "react";
import { Users as UsersIcon, ShoppingCart, Wallet, Utensils } from "lucide-react";
import api from "../services/api";
import { Card, StatCard, Badge } from "../components/UI.jsx";

const fmt = (n) => `UGX ${Number(n || 0).toFixed(2)}`;

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [meals, setMeals] = useState([]);

  useEffect(() => {
    api.get("/users").then((r) => setUsers(r.data)).catch(() => {});
    api.get("/orders").then((r) => setOrders(r.data));
    api.get("/meals").then((r) => setMeals(r.data));
  }, []);

  const pending = orders.filter((o) => o.status === "Pending").length;
  const totalBalance = users.reduce((s, u) => s + Number(u.balance || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={UsersIcon} label="Total users" value={users.length} color="accent" />
        <StatCard icon={ShoppingCart} label="Pending orders" value={pending} color="orange" />
        <StatCard icon={Utensils} label="Meals available" value={meals.filter((m) => m.is_available).length} color="brand" />
        <StatCard icon={Wallet} label="Total balance held" value={fmt(totalBalance)} color="brand" />
      </div>

      <Card>
        <h3 className="font-semibold mb-4">Latest orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500">
              <tr><th className="py-2">#</th><th>User</th><th>Type</th><th>Total</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.slice(0, 10).map((o) => (
                <tr key={o.id}>
                  <td className="py-2">#{o.id}</td>
                  <td>{o.user_name}</td>
                  <td className="capitalize">{o.order_type}</td>
                  <td>{fmt(o.total_amount)}</td>
                  <td><Badge color={o.status === "Approved" ? "green" : o.status === "Rejected" ? "red" : "orange"}>{o.status}</Badge></td>
                  <td>{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
