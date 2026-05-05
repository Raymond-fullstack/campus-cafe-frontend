import { useEffect, useState } from "react";
import { Check, X, ClipboardList } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { Card, Badge, EmptyState, LoadingSpinner } from "../components/UI.jsx";

const fmt = (n) => `UGX ${Number(n || 0).toFixed(2)}`;

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const q = filter ? `?status=${filter}` : "";
      const r = await api.get(`/orders${q}`);
      setOrders(r.data);
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const act = async (id, action) => {
    try {
      await api.post(`/orders/${id}/${action}`);
      load();
    } catch (error) {
      console.error(`Failed to ${action} order:`, error);
    }
  };

  const canAct = ["cashier", "manager", "super_admin"].includes(user?.role);

  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Orders</h3>
        <select
          className="input max-w-[180px]"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All orders</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders found"
          description={filter ? `No ${filter.toLowerCase()} orders at the moment.` : "Orders will appear here once users place them."}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Items</th>
                <th>Type</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-medium text-gray-900">#{o.id}</td>
                  <td className="text-gray-900">{o.user_name || `User ${o.user_id}`}</td>
                  <td className="max-w-[280px]">
                    <div className="text-sm text-gray-600 leading-relaxed">
                      {o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                    </div>
                  </td>
                  <td className="capitalize text-gray-700">{o.order_type}</td>
                  <td className="font-medium text-gray-900">{fmt(o.total_amount)}</td>
                  <td>
                    <Badge color={o.status === "Approved" ? "green" : o.status === "Rejected" ? "red" : "orange"}>
                      {o.status}
                    </Badge>
                  </td>
                  <td className="text-sm text-gray-500">
                    {new Date(o.created_at).toLocaleString()}
                  </td>
                  <td>
                    {canAct && o.status === "Pending" && (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => act(o.id, "approve")}
                          className="btn bg-brand-50 text-brand-700 hover:bg-brand-100 text-sm"
                        >
                          <Check size={14} />
                          Approve
                        </button>
                        <button
                          onClick={() => act(o.id, "reject")}
                          className="btn bg-red-50 text-red-700 hover:bg-red-100 text-sm"
                        >
                          <X size={14} />
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
