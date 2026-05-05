import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Minus, ShoppingBag } from "lucide-react";
import api from "../services/api";
import { Card, Badge } from "../components/UI.jsx";

const fmt = (n) => `UGX ${Number(n || 0).toFixed(2)}`;

export default function NewOrder() {
  const nav = useNavigate();
  const [mode, setMode] = useState("plate");
  const [meals, setMeals] = useState([]);
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({}); // id -> qty

  useEffect(() => {
    api.get("/meals").then((r) => setMeals(r.data.filter((m) => m.is_available)));
    api.get("/food-items").then((r) => setItems(r.data.filter((i) => i.is_available)));
  }, []);

  const source = mode === "plate" ? meals : items;
  const priceOf = (it) => {
    if (mode === "plate") {
      const p = Number(it.price);
      const d = Number(it.discount_percentage || 0);
      return p * (100 - d) / 100;
    }
    return Number(it.price);
  };

  const inc = (id) => setCart({ ...cart, [id]: (cart[id] || 0) + 1 });
  const dec = (id) => setCart({ ...cart, [id]: Math.max(0, (cart[id] || 0) - 1) });

  const total = useMemo(() => source.reduce((s, it) => s + (cart[it.id] || 0) * priceOf(it), 0), [cart, source, mode]);

  const grouped = useMemo(() => {
    if (mode === "plate") return { Meals: source };
    return source.reduce((acc, it) => { (acc[it.category] ||= []).push(it); return acc; }, {});
  }, [source, mode]);

  const submit = async () => {
    const payload = {
      order_type: mode,
      items: Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => mode === "plate"
          ? { meal_id: Number(id), quantity: q }
          : { food_item_id: Number(id), quantity: q }),
    };
    if (payload.items.length === 0) return;
    await api.post("/orders", payload);
    nav("/orders");
  };

  const switchMode = (m) => { setMode(m); setCart({}); };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="flex gap-2">
          <button onClick={() => switchMode("plate")} className={mode === "plate" ? "btn-primary" : "btn-ghost"}>Choose Meals</button>
          <button onClick={() => switchMode("custom")} className={mode === "custom" ? "btn-primary" : "btn-ghost"}>Build Custom Meal</button>
        </div>

        {Object.entries(grouped).map(([group, list]) => (
          <Card key={group}>
            <h3 className="font-semibold mb-3">{group}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {list.map((it) => (
                <div key={it.id} className="border border-gray-100 rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      {it.name}
                      {it.is_special && <Badge color="orange">Special</Badge>}
                      {it.discount_percentage > 0 && <Badge color="green">-{it.discount_percentage}%</Badge>}
                    </div>
                    <div className="text-sm text-gray-500">{fmt(priceOf(it))}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost p-2" onClick={() => dec(it.id)}><Minus size={14} /></button>
                    <span className="w-6 text-center">{cart[it.id] || 0}</span>
                    <button className="btn-ghost p-2" onClick={() => inc(it.id)}><Plus size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card className="h-fit sticky top-6">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><ShoppingBag size={18} /> Your order</h3>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => {
            const it = source.find((s) => s.id === Number(id));
            if (!it) return null;
            return (
              <div key={id} className="flex justify-between text-sm">
                <span>{it.name} × {q}</span>
                <span>{fmt(priceOf(it) * q)}</span>
              </div>
            );
          })}
          {total === 0 && <div className="text-sm text-gray-500">No items selected.</div>}
        </div>
        <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between font-semibold">
          <span>Total</span><span>{fmt(total)}</span>
        </div>
        <button className="btn-primary w-full justify-center mt-3" disabled={total === 0} onClick={submit}>
          Submit order
        </button>
        <p className="text-xs text-gray-500 mt-2">A cashier will review and approve.</p>
      </Card>
    </div>
  );
}
