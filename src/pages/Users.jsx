import { useEffect, useState } from "react";
import { Wallet, Trash2, ArrowDownCircle, ArrowUpCircle, Users as UsersIcon } from "lucide-react";
import api from "../services/api";
import { Card, Modal, Badge, Input, ConfirmDialog, EmptyState, LoadingSpinner } from "../components/UI.jsx";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [adj, setAdj] = useState(null); // {user, type}
  const [amount, setAmount] = useState(""); const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await api.get("/users");
      setUsers(r.data);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const url = `/accounts/${adj.user.id}/${adj.type}`;
    try {
      await api.post(url, { amount: Number(amount), note });
      setAdj(null); setAmount(""); setNote(""); load();
    } catch (error) {
      console.error("Failed to adjust balance:", error);
    }
  };

  const del = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };

  const toggle = async (u) => {
    const status = u.status === "active" ? "inactive" : "active";
    try {
      await api.patch(`/users/${u.id}`, { status });
      load();
    } catch (error) {
      console.error("Failed to toggle user status:", error);
    }
  };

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
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Users</h3>

      {users.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description="Users will appear here once they register for accounts."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Balance</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium text-gray-900">{u.full_name}</td>
                  <td className="text-gray-600">{u.email}</td>
                  <td><Badge color="blue">{u.role}</Badge></td>
                  <td>
                    <span className={Number(u.balance) < 0 ? "text-red-600 font-medium" : "text-gray-900 font-medium"}>
                      UGX {Number(u.balance).toFixed(2)}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => toggle(u)} className="transition-colors">
                      <Badge color={u.status === "active" ? "green" : "gray"}>
                        {u.status}
                      </Badge>
                    </button>
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        className="btn bg-brand-50 text-brand-700 hover:bg-brand-100 text-sm"
                        onClick={() => setAdj({ user: u, type: "deposit" })}
                      >
                        <ArrowDownCircle size={14} />
                        Deposit
                      </button>
                      <button
                        className="btn bg-orange-50 text-orange-700 hover:bg-orange-100 text-sm"
                        onClick={() => setAdj({ user: u, type: "withdraw" })}
                      >
                        <ArrowUpCircle size={14} />
                        Withdraw
                      </button>
                      <button
                        className="btn-danger text-sm"
                        onClick={() => setConfirmDelete(u)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!adj} onClose={() => setAdj(null)} title={`${adj?.type === "deposit" ? "Deposit to" : "Withdraw from"} ${adj?.user.full_name}`}>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            <Wallet size={16} />
            Current balance: UGX {Number(adj?.user.balance || 0).toFixed(2)}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Note (optional)</label>
            <Input
              placeholder="Add a note for this transaction"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={() => setAdj(null)} className="btn-ghost flex-1">
              Cancel
            </button>
            <button className="btn-primary flex-1 justify-center">
              Confirm {adj?.type}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete user"
        message={`Are you sure you want to delete "${confirmDelete?.full_name}"? This will permanently remove their account and cannot be undone.`}
        onConfirm={() => del(confirmDelete.id)}
        confirmText="Delete user"
      />
    </Card>
  );
}
