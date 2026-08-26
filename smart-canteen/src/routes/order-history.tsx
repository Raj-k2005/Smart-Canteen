import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Calendar,
  Receipt,
  Package,
  ArrowLeft,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/order-history")({
  component: OrderHistoryPage,
});

function fmt(ts: number) {
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function OrderHistoryPage() {
  const { orderHistory, user } = useAppStore();

  // ── Revenue calculations ──────────────────────────────────────────────────
  const today = new Date();
  const todayStr = today.toDateString();
  const thisMonth = today.getMonth();
  const thisYear = today.getFullYear();

  const dailyRevenue = useMemo(
    () =>
      orderHistory
        .filter((o) => new Date(o.completedAt).toDateString() === todayStr)
        .reduce((s, o) => s + o.total, 0),
    [orderHistory],
  );

  const monthlyRevenue = useMemo(
    () =>
      orderHistory
        .filter((o) => {
          const d = new Date(o.completedAt);
          return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
        })
        .reduce((s, o) => s + o.total, 0),
    [orderHistory],
  );

  const totalRevenue = useMemo(
    () => orderHistory.reduce((s, o) => s + o.total, 0),
    [orderHistory],
  );

  // Group orders by date for display
  const grouped = useMemo(() => {
    const map = new Map<string, typeof orderHistory>();
    for (const o of orderHistory) {
      const key = fmtDate(o.completedAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(o);
    }
    return Array.from(map.entries()); // [dateStr, orders[]]
  }, [orderHistory]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link to={user?.role === "admin" ? "/admin" : "/profile"}>
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Order History</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {orderHistory.length} completed order{orderHistory.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Revenue summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Today's revenue",
            value: `₹${dailyRevenue}`,
            sub: today.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
            icon: Calendar,
            accent: "text-primary bg-primary/10",
          },
          {
            label: "This month",
            value: `₹${monthlyRevenue}`,
            sub: today.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
            icon: TrendingUp,
            accent: "text-success bg-success/10",
          },
          {
            label: "All time",
            value: `₹${totalRevenue}`,
            sub: `${orderHistory.length} orders`,
            icon: Receipt,
            accent: "text-warning bg-warning/10",
          },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl glass p-5 shadow-soft"
          >
            <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl ${s.accent}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs font-medium text-muted-foreground">{s.label}</div>
            <div className="mt-0.5 text-[11px] text-muted-foreground">{s.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Order list */}
      <div className="mt-8">
        {orderHistory.length === 0 ? (
          <div className="grid place-items-center rounded-3xl glass p-16 text-center">
            <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-base font-semibold">No completed orders yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Orders will appear here once they are marked as completed.
            </p>
            <Link to="/dashboard">
              <Button className="mt-6 rounded-full gradient-hero text-primary-foreground shadow-glow">
                Browse menu
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map(([date, orders]) => (
              <div key={date}>
                {/* Date header */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {date}
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <div className="space-y-3">
                  {orders.map((order, i) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="rounded-2xl glass p-5 shadow-soft"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        {/* Left — order info */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-muted-foreground">
                              {order.id}
                            </span>
                            <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-success">
                              Completed
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-sm font-bold text-primary">
                              {order.token}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {fmt(order.completedAt)}
                            </span>
                          </div>
                        </div>

                        {/* Right — total */}
                        <div className="text-right">
                          <div className="text-xl font-bold">₹{order.total}</div>
                          <div className="text-xs text-muted-foreground">
                            {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                          </div>
                        </div>
                      </div>

                      {/* Items breakdown */}
                      {order.items.length > 0 && (
                        <div className="mt-4 space-y-1 border-t border-border pt-3">
                          {order.items.map((item, j) => (
                            <div
                              key={j}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="text-muted-foreground">
                                {item.quantity}× {item.name}
                              </span>
                              <span className="font-medium">
                                ₹{item.price * item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
