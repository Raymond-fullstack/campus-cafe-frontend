import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import api from "../services/api";
import { Card, Modal, Badge } from "../components/UI.jsx";

const empty = { full_name: "", email: "", phone: "", role: "cashier" };

export default function Staff() {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [created, setCreated] = useState(null);

  const load = () => api.get("/users").then((r) => setList(r.data.filter((u) => ["cashier", "staff", "manager"].includes(u.role))));
  useEffect(() => {
    const fetchData = async () => {
      const r = await api.get("/users");
      setList(r.data.filter((u) => ["cashier", "staff", "manager"].includes(u.role)));
    };
    fetchData();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/users/staff", form);
    setCreated(data); setForm(empty); load();
  };

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">Staff accounts</h3>
        <button onClick={() => { setOpen(true); setCreated(null); }} className="btn-accent"><UserPlus size={16} />Add staff</button>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-gray-500"><tr><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th>Must change pw</th></tr></thead>
        <tbody className="divide-y divide-gray-100">
          {list.map((u) => (
            <tr key={u.id}>
              <td className="py-2">{u.full_name}</td>
              <td>{u.email}</td>
              <td><Badge color="blue">{u.role}</Badge></td>
              <td><Badge color={u.status === "active" ? "green" : "gray"}>{u.status}</Badge></td>
              <td>{u.must_change_password ? <Badge color="orange">Yes</Badge> : <Badge>No</Badge>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal open={open} onClose={() => setOpen(false)} title="Create staff account">
        {created ? (
          <div className="space-y-3">
            <div className="text-sm">Account created. Default password is configured server-side and the user will be required to change it on first login.</div>
            <div className="text-xs bg-gray-50 p-3 rounded-lg">
              <div><b>Email:</b> {created.email}</div>
              <div><b>Role:</b> {created.role}</div>
            </div>
            <button className="btn-primary w-full justify-center" onClick={() => { setOpen(false); setCreated(null); }}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input className="input" placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
            <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="cashier">Cashier</option>
              <option value="staff">Staff</option>
            </select>
            <button className="btn-primary w-full justify-center">Create</button>
          </form>
        )}
      </Modal>
    </Card>
  );
}
