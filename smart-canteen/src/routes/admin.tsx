import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import {
  ShoppingBag,
  TrendingUp,
  Clock,
  Users,
  ChevronRight,
  Plus,
  Edit3,
  Trash2,
  X,
  History,
  BarChart2,
  TrendingDown,
  Award,
} from "lucide-react";
import {
  salesData,
  categoryData,
  foodItems,
  type Category,
} from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAppStore, type AdminManagedOrder } from "@/store/app-store";
import type { FoodItem } from "@/lib/mock-data";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

const COLORS = [
  "oklch(0.62 0.19 38)",
  "oklch(0.74 0.17 55)",
  "oklch(0.82 0.13 75)",
  "oklch(0.65 0.15 155)",
  "oklch(0.55 0.18 250)",
];

const CATEGORIES: Category[] = ["veg", "non-veg", "snacks", "drinks", "fast-food"];

const API = "http://localhost:8000/api";

// ── Add Menu Item Modal ────────────────────────────────────────────────────────

interface AddItemModalProps {
  onClose: () => void;
  onAdded: (item: FoodItem) => void;
  token: string | undefined;
}

function AddItemModal({ onClose, onAdded, token }: AddItemModalProps) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "veg" as Category,
    prepTime: "",
    image: "",
    tag: "",
    popular: false,
    available: true,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: string, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.description.trim()) e.description = "Required";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
      e.price = "Enter a valid price";
    if (!form.prepTime || isNaN(Number(form.prepTime)) || Number(form.prepTime) <= 0)
      e.prepTime = "Enter prep time in minutes";
    return e;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        prepTime: Number(form.prepTime),
        image:
          form.image.trim() ||
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        tag: form.tag.trim(),
        popular: form.popular,
        available: form.available,
        rating: 4.0,
      };

      const res = await fetch(`${API}/menu/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(JSON.stringify(data));
      }

      const created = await res.json();
      // Normalise backend response to FoodItem shape
      const item: FoodItem = {
        id: String(created.id),
        name: created.name,
        description: created.description,
        price: created.price,
        rating: Number(created.rating),
        image: created.image,
        category: created.category as Category,
        available: created.available,
        prepTime: created.prepTime ?? created.prep_time,
        popular: created.popular ?? false,
        tag: created.tag ?? "",
      };

      onAdded(item);
      toast.success(`"${item.name}" added to menu`);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to add item. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg rounded-3xl glass-strong p-7 shadow-elev"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">Add menu item</h2>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {/* Name */}
          <div className="space-y-1">
            <Label htmlFor="mi-name">Name</Label>
            <Input
              id="mi-name"
              placeholder="e.g. Masala Dosa"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label htmlFor="mi-desc">Description</Label>
            <Input
              id="mi-desc"
              placeholder="Short description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          {/* Price + PrepTime */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="mi-price">Price (₹)</Label>
              <Input
                id="mi-price"
                type="number"
                min={1}
                placeholder="120"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
              />
              {errors.price && <p className="text-xs text-destructive">{errors.price}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="mi-prep">Prep time (min)</Label>
              <Input
                id="mi-prep"
                type="number"
                min={1}
                placeholder="10"
                value={form.prepTime}
                onChange={(e) => set("prepTime", e.target.value)}
              />
              {errors.prepTime && (
                <p className="text-xs text-destructive">{errors.prepTime}</p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set("category", c)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    form.category === c
                      ? "gradient-hero text-primary-foreground shadow-glow"
                      : "border border-border hover:bg-accent"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Image URL */}
          <div className="space-y-1">
            <Label htmlFor="mi-img">Image URL (optional)</Label>
            <Input
              id="mi-img"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => set("image", e.target.value)}
            />
          </div>

          {/* Tag + toggles */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="mi-tag">Tag (optional)</Label>
              <Input
                id="mi-tag"
                placeholder="e.g. New"
                value={form.tag}
                onChange={(e) => set("tag", e.target.value)}
              />
            </div>
            <div className="flex items-end gap-4 pb-0.5">
              <label className="flex cursor-pointer items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={form.popular}
                  onChange={(e) => set("popular", e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Popular
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(e) => set("available", e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Available
              </label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl gradient-hero text-primary-foreground shadow-glow hover:opacity-90"
          >
            {loading ? "Saving…" : "Add to menu"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

// ── Analyze Panel ──────────────────────────────────────────────────────────────

interface ItemStat {
  name: string;
  orders: number;       // number of orders containing this item
  quantity: number;     // total units sold
  revenue: number;
}

interface AnalyzePanelProps {
  onClose: () => void;
  itemStats: ItemStat[];
}

function AnalyzePanel({ onClose, itemStats }: AnalyzePanelProps) {
  const [tab, setTab] = useState<"most" | "least">("most");

  const sorted = [...itemStats].sort((a, b) =>
    tab === "most" ? b.quantity - a.quantity : a.quantity - b.quantity,
  );

  const maxQty = sorted[0]?.quantity || 1;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end bg-background/60 backdrop-blur-sm">
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="relative flex h-full w-full max-w-xl flex-col overflow-hidden bg-background shadow-elev"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">Item Analysis</h2>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab toggle */}
        <div className="flex gap-2 border-b border-border px-6 py-3">
          <button
            onClick={() => setTab("most")}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === "most"
                ? "gradient-hero text-primary-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:bg-accent"
            }`}
          >
            <Award className="h-3.5 w-3.5" /> Most sold
          </button>
          <button
            onClick={() => setTab("least")}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === "least"
                ? "bg-destructive text-destructive-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:bg-accent"
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" /> Least sold
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {itemStats.length === 0 ? (
            <div className="grid place-items-center py-20 text-center">
              <BarChart2 className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
              <p className="font-semibold">No data yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Analysis will appear once orders are completed.
              </p>
            </div>
          ) : (
            <>
              {/* Bar chart — top 8 */}
              <div className="mb-6 h-56 rounded-2xl glass p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sorted.slice(0, 8)}
                    layout="vertical"
                    margin={{ left: 0, right: 16, top: 4, bottom: 4 }}
                  >
                    <XAxis type="number" fontSize={11} stroke="currentColor" />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={90}
                      fontSize={10}
                      stroke="currentColor"
                      tickFormatter={(v: string) =>
                        v.length > 12 ? v.slice(0, 12) + "…" : v
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "none",
                        boxShadow: "0 4px 16px rgba(0,0,0,.1)",
                        fontSize: 12,
                      }}
                      formatter={(val: number) => [`${val} units`, "Sold"]}
                    />
                    <Bar
                      dataKey="quantity"
                      radius={[0, 6, 6, 0]}
                      fill={
                        tab === "most"
                          ? "oklch(0.62 0.19 38)"
                          : "oklch(0.55 0.18 25)"
                      }
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Ranked list */}
              <div className="space-y-2">
                {sorted.map((item, i) => {
                  const pct = Math.round((item.quantity / maxQty) * 100);
                  const isBest = tab === "most" && i === 0;
                  const isWorst = tab === "least" && i === 0;
                  return (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={`rounded-2xl p-4 ${
                        isBest
                          ? "bg-primary/10 border border-primary/20"
                          : isWorst
                            ? "bg-destructive/10 border border-destructive/20"
                            : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Rank badge */}
                          <div
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                              i === 0
                                ? tab === "most"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-destructive text-destructive-foreground"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {i + 1}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{item.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.orders} order{item.orders !== 1 ? "s" : ""} · ₹{item.revenue} revenue
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-base font-bold">{item.quantity}</div>
                          <div className="text-[10px] text-muted-foreground">units sold</div>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-background/50">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, delay: i * 0.03 }}
                          className={`h-full rounded-full ${
                            tab === "most" ? "bg-primary" : "bg-destructive"
                          }`}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ── Admin Page ─────────────────────────────────────────────────────────────────

function AdminPage() {
  const navigate = useNavigate();
  const {
    user,
    apiMenuItems,
    addApiMenuItem,
    removeApiMenuItem,
    adminManagedOrders,
    advanceAdminOrderStatus,
    orderHistory,
  } = useAppStore();

  // Guard — must be logged in as admin
  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate({ to: "/admin-login" });
    }
  }, [user, navigate]);

  if (!user || user.role !== "admin") return null;

  const [showModal, setShowModal] = useState(false);
  const [showAnalyze, setShowAnalyze] = useState(false);

  // ── Item stats from completed order history ──────────────────────────────
  const itemStats = useMemo(() => {
    const map = new Map<string, { orders: number; quantity: number; revenue: number }>();
    for (const order of orderHistory) {
      for (const item of order.items) {
        const existing = map.get(item.name) ?? { orders: 0, quantity: 0, revenue: 0 };
        map.set(item.name, {
          orders: existing.orders + 1,
          quantity: existing.quantity + item.quantity,
          revenue: existing.revenue + item.price * item.quantity,
        });
      }
    }
    return Array.from(map.entries()).map(([name, s]) => ({ name, ...s }));
  }, [orderHistory]);

  // All menu items visible in the admin panel = static + API-added
  const allMenuItems = [...foodItems, ...apiMenuItems];

  // Live orders from store (placed by customers)
  const liveOrders: AdminManagedOrder[] = adminManagedOrders;

  const STATUS_LABELS: Record<AdminManagedOrder["status"], string> = {
    pending: "Pending",
    preparing: "Preparing",
    ready: "Ready",
    completed: "Completed",
  };

  const STATUS_COLORS: Record<AdminManagedOrder["status"], string> = {
    pending: "bg-muted text-muted-foreground",
    preparing: "bg-warning/15 text-warning",
    ready: "bg-primary/15 text-primary",
    completed: "bg-success/15 text-success",
  };

  // Revenue stats from order history
  const todayStr = new Date().toDateString();
  const monthStr = `${new Date().getMonth()}-${new Date().getFullYear()}`;
  const dailyRevenue = orderHistory
    .filter((o) => new Date(o.completedAt).toDateString() === todayStr)
    .reduce((s, o) => s + o.total, 0);
  const monthlyRevenue = orderHistory
    .filter((o) => {
      const d = new Date(o.completedAt);
      return `${d.getMonth()}-${d.getFullYear()}` === monthStr;
    })
    .reduce((s, o) => s + o.total, 0);

  const stats = [
    { label: "Total orders", value: String(liveOrders.length + orderHistory.length), icon: ShoppingBag, accent: "text-primary bg-primary/10", change: "" },
    { label: "Pending", value: String(liveOrders.filter((o) => o.status !== "completed").length), icon: Clock, accent: "text-warning bg-warning/10", change: "" },
    { label: "Today's revenue", value: `₹${dailyRevenue}`, icon: TrendingUp, accent: "text-success bg-success/10", change: "" },
    { label: "Monthly revenue", value: `₹${monthlyRevenue}`, icon: Users, accent: "text-accent-foreground bg-accent", change: "" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      {showModal && (
        <AddItemModal
          token={user?.token}
          onClose={() => setShowModal(false)}
          onAdded={addApiMenuItem}
        />
      )}

      <AnimatePresence>
        {showAnalyze && (
          <AnalyzePanel
            onClose={() => setShowAnalyze(false)}
            itemStats={itemStats}
          />
        )}
      </AnimatePresence>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage orders, menu, and analytics
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => setShowAnalyze(true)}
            variant="outline"
            className="rounded-full"
          >
            <BarChart2 className="mr-1.5 h-4 w-4" /> Analyze
          </Button>
          <Link to="/order-history">
            <Button variant="outline" className="rounded-full">
              <History className="mr-1.5 h-4 w-4" /> Order History
            </Button>
          </Link>
          <Button
            onClick={() => setShowModal(true)}
            className="rounded-full gradient-hero text-primary-foreground shadow-glow"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add menu item
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl glass p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <div className={`grid h-10 w-10 place-items-center rounded-xl ${s.accent}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-success">{s.change}</span>
            </div>
            <div className="mt-3 text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl glass p-5 shadow-soft lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Weekly revenue & orders</h3>
            <span className="text-xs text-muted-foreground">Last 7 days</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.9 0.01 250)"
                  opacity={0.4}
                />
                <XAxis dataKey="day" stroke="currentColor" fontSize={12} />
                <YAxis stroke="currentColor" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "none",
                    boxShadow: "0 8px 24px rgba(0,0,0,.1)",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="oklch(0.62 0.19 38)"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="oklch(0.74 0.17 55)"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl glass p-5 shadow-soft">
          <h3 className="mb-3 text-sm font-semibold">Category mix</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="mt-6 rounded-2xl glass p-5 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Live orders</h3>
          <span className="text-xs text-muted-foreground">
            {liveOrders.filter((o) => o.status !== "completed").length} active
          </span>
        </div>
        {liveOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No orders yet. Orders placed by customers will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="pb-3 pr-4">Order</th>
                  <th className="pb-3 pr-4">Token</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Items</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Time</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {liveOrders.map((o) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="py-3 pr-4 font-mono text-xs">{o.id}</td>
                    <td className="py-3 pr-4 font-bold">{o.token}</td>
                    <td className="py-3 pr-4">{o.customer}</td>
                    <td className="py-3 pr-4">{o.items}</td>
                    <td className="py-3 pr-4">₹{o.total}</td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{o.time}</td>
                    <td className="py-3 pr-4">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_COLORS[o.status]}`}>
                        {STATUS_LABELS[o.status]}
                      </span>
                    </td>
                    <td className="py-3">
                      {o.status !== "completed" ? (
                        <button
                          onClick={() => {
                            advanceAdminOrderStatus(o.id);
                            const nextLabels: Record<string, string> = {
                              pending: "Preparing",
                              preparing: "Ready",
                              ready: "Completed",
                            };
                            toast.success(`${o.id} → ${nextLabels[o.status] ?? "Done"}`);
                          }}
                          className="flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20"
                        >
                          Next <ChevronRight className="h-3 w-3" />
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-success">Done ✓</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Menu management */}
      <div className="mt-6 rounded-2xl glass p-5 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Menu items</h3>
          <span className="text-xs text-muted-foreground">{allMenuItems.length} total</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {allMenuItems.map((item) => {
            const isApiItem = apiMenuItems.some((a) => a.id === item.id);
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl bg-muted/50 p-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <div className="truncate text-sm font-semibold">{item.name}</div>
                    {isApiItem && (
                      <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary">
                        New
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ₹{item.price} · {item.category}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-accent">
                    <Edit3 className="h-4 w-4" />
                  </button>
                  {isApiItem ? (
                    <button
                      onClick={() => {
                        removeApiMenuItem(item.id);
                        toast.success(`"${item.name}" removed`);
                      }}
                      className="grid h-8 w-8 place-items-center rounded-lg text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => toast.error("Static menu items cannot be deleted here")}
                      className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-accent"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
