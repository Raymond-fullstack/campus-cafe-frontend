import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Package } from "lucide-react";
import api from "../services/api";
import { Card, Modal, Badge, Input, ConfirmDialog, EmptyState, LoadingSpinner } from "../components/UI.jsx";

const empty = { name: "", price: 0, category: "Carb", is_available: true };
const CATS = ["Carb", "Protein", "Vegetable", "Extra"];

export default function FoodItems() {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await api.get("/food-items");
      setList(r.data);
    } catch (error) {
      console.error("Failed to load food items:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const data = { ...form, price: Number(form.price) };
    const formData = new FormData();
    formData.append("data", JSON.stringify(data));
    if (file) formData.append("file", file);
    const url = form.id ? `/food-items/${form.id}` : "/food-items";
    const method = form.id ? "put" : "post";
    try {
      await api[method](url, formData);
      setOpen(false); setForm(empty); setFile(null); load();
    } catch (error) {
      console.error("Failed to save food item:", error);
    }
  };

  const del = async (id) => {
    try {
      await api.delete(`/food-items/${id}`);
      load();
    } catch (error) {
      console.error("Failed to delete food item:", error);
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
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Food items</h3>
        <button onClick={() => { setForm(empty); setOpen(true); }} className="btn-accent">
          <Plus size={16} />
          Add item
        </button>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No food items yet"
          description="Start by adding your first food item to the menu."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((f) => (
                <tr key={f.id}>
                  <td>
                    {f.image_url ? (
                      <img
                        src={`http://localhost:8000${f.image_url}`}
                        alt={f.name}
                        className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                        <Package size={20} className="text-gray-400" />
                      </div>
                    )}
                  </td>
                  <td className="font-medium text-gray-900">{f.name}</td>
                  <td><Badge color="blue">{f.category}</Badge></td>
                  <td className="font-medium">UGX {Number(f.price).toFixed(2)}</td>
                  <td><Badge color={f.is_available ? "green" : "gray"}>{f.is_available ? "Available" : "Hidden"}</Badge></td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        className="btn-ghost text-sm"
                        onClick={() => { setForm(f); setOpen(true); }}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        className="btn-danger text-sm"
                        onClick={() => setConfirmDelete(f)}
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

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit item" : "Add item"}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <Input
              placeholder="Item name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="input"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_available"
              checked={form.is_available}
              onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
            />
            <label htmlFor="is_available" className="text-sm text-gray-700">Available for ordering</label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost flex-1">
              Cancel
            </button>
            <button className="btn-primary flex-1 justify-center">
              {form.id ? "Save changes" : "Create item"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete food item"
        message={`Are you sure you want to delete "${confirmDelete?.name}"? This action cannot be undone.`}
        onConfirm={() => del(confirmDelete.id)}
        confirmText="Delete item"
      />
    </Card>
  );
}
