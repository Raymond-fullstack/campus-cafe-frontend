import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, ChefHat, Star } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { Card, Modal, Badge, Input, ConfirmDialog, EmptyState, LoadingSpinner } from "../components/UI.jsx";

const empty = { name: "", description: "", price: 0, image_url: "", is_special: false, discount_percentage: 0, is_available: true };

export default function Meals() {
  const { user } = useAuth();
  const [meals, setMeals] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const canEdit = ["manager", "super_admin"].includes(user?.role);

  const load = async () => {
    try {
      const r = await api.get("/meals");
      setMeals(r.data);
    } catch (error) {
      console.error("Failed to load meals:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const data = { ...form, price: Number(form.price), discount_percentage: Number(form.discount_percentage) };
    const formData = new FormData();
    formData.append("data", JSON.stringify(data));
    if (file) formData.append("file", file);
    const url = form.id ? `/meals/${form.id}` : "/meals";
    const method = form.id ? "put" : "post";
    try {
      await api[method](url, formData);
      setOpen(false); setForm(empty); setFile(null); load();
    } catch (error) {
      console.error("Failed to save meal:", error);
    }
  };

  const del = async (id) => {
    try {
      await api.delete(`/meals/${id}`);
      load();
    } catch (error) {
      console.error("Failed to delete meal:", error);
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
        <h3 className="text-lg font-semibold text-gray-900">Meals</h3>
        {canEdit && (
          <button onClick={() => { setForm(empty); setOpen(true); }} className="btn-accent">
            <Plus size={16} />
            Add meal
          </button>
        )}
      </div>

      {meals.length === 0 ? (
        <EmptyState
          icon={ChefHat}
          title="No meals available"
          description="Start by adding delicious meals to your cafeteria menu."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {meals.map((m) => (
            <div key={m.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200">
              {m.image_url && (
                <img
                  src={`http://localhost:8000${m.image_url}`}
                  alt={m.name}
                  className="w-full h-32 object-cover rounded-lg mb-4 border border-gray-100"
                />
              )}

              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-lg mb-1">{m.name}</h4>
                  {m.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{m.description}</p>
                  )}
                </div>
                <div className="text-right ml-4">
                  <div className="text-lg font-bold text-gray-900">
                    UGX {Number(m.price).toFixed(2)}
                  </div>
                  {m.discount_percentage > 0 && (
                    <Badge color="green" className="mt-1">
                      -{m.discount_percentage}%
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {m.is_special && (
                    <Badge color="orange">
                      <Star size={12} className="mr-1" />
                      Special
                    </Badge>
                  )}
                  <Badge color={m.is_available ? "green" : "gray"}>
                    {m.is_available ? "Available" : "Hidden"}
                  </Badge>
                </div>

                {canEdit && (
                  <div className="flex gap-2">
                    <button
                      className="btn-ghost text-sm"
                      onClick={() => { setForm(m); setOpen(true); }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="btn-danger text-sm"
                      onClick={() => setConfirmDelete(m)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit meal" : "Add meal"}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <Input
              placeholder="Meal name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="input"
              placeholder="Brief description of the meal"
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Discount %</label>
              <Input
                type="number"
                step="0.01"
                placeholder="0"
                value={form.discount_percentage}
                onChange={(e) => setForm({ ...form, discount_percentage: e.target.value })}
              />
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

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_special"
                checked={form.is_special}
                onChange={(e) => setForm({ ...form, is_special: e.target.checked })}
              />
              <label htmlFor="is_special" className="text-sm text-gray-700">Mark as special meal</label>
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
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost flex-1">
              Cancel
            </button>
            <button className="btn-primary flex-1 justify-center">
              {form.id ? "Save changes" : "Create meal"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete meal"
        message={`Are you sure you want to delete "${confirmDelete?.name}"? This action cannot be undone.`}
        onConfirm={() => del(confirmDelete.id)}
        confirmText="Delete meal"
      />
    </Card>
  );
}
