import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Users, TrendingUp, Activity, Clock } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { useMemo } from "react";

export const Route = createFileRoute("/queue")({
  component: QueuePage,
});

function crowdLevel(inQueue: number): { label: "Low" | "Medium" | "High"; pct: string } {
  if (inQueue <= 3) return { label: "Low",    pct: "20%" };
  if (inQueue <= 8) return { label: "Medium", pct: "60%" };
  return              { label: "High",   pct: "90%" };
}

function QueuePage() {
  const { adminManagedOrders, orderHistory } = useAppStore();

  // "Now serving" = first order with status "ready" in adminManagedOrders
  // adminManagedOrders is persisted to localStorage so it's shared across tabs
  const nowServing = useMemo(
    () => adminManagedOrders.find((o) => o.status === "ready") ?? null,
    [adminManagedOrders],
  );

  // Upcoming = pending + preparing, sorted oldest first, excluding now-serving
  const upcoming = useMemo(
    () =>
      adminManagedOrders
        .filter(
          (o) =>
            (o.status === "pending" || o.status === "preparing") &&
            o.id !== nowServing?.id,
        )
        .sort((a, b) => a.placedAt - b.placedAt)
        .slice(0, 6),
    [adminManagedOrders, nowServing],
  );

  const inQueue = upcoming.length + (nowServing ? 1 : 0);

  const todayStr = new Date().toDateString();
  const todayCount =
    adminManagedOrders.filter((o) => new Date(o.placedAt).toDateString() === todayStr).length +
    orderHistory.filter((o) => new Date(o.completedAt).toDateString() === todayStr).length;

  const crowd = crowdLevel(upcoming.length);

  const withEta = upcoming.map((o, i) => ({
    ...o,
    eta: `${(i + 1) * 2} min`,
  }));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Live Queue</h1>
        <p className="mt-1 text-sm text-muted-foreground">Real-time canteen activity</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">

        {/* ── Now serving card ── */}
        <AnimatePresence mode="wait">
          {nowServing ? (
            <motion.div
              key={nowServing.token}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.35 }}
              className="rounded-3xl gradient-hero p-8 text-primary-foreground shadow-elev"
            >
              <p className="text-xs uppercase tracking-widest opacity-80">Now serving</p>
              <motion.div
                key={nowServing.token}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="mt-3 text-7xl font-black md:text-8xl"
              >
                {nowServing.token}
              </motion.div>
              <p className="mt-1 text-sm opacity-80">{nowServing.customer}</p>
              <p className="mt-0.5 text-xs opacity-60">
                {nowServing.items} item{nowServing.items !== 1 ? "s" : ""} · Ready for pickup
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-background/15 p-3 text-center backdrop-blur">
                  <Users className="mx-auto h-4 w-4" />
                  <div className="mt-1 text-xl font-bold">{inQueue}</div>
                  <div className="text-[10px] opacity-80">In queue</div>
                </div>
                <div className="rounded-2xl bg-background/15 p-3 text-center backdrop-blur">
                  <Clock className="mx-auto h-4 w-4" />
                  <div className="mt-1 text-xl font-bold">
                    {upcoming.length === 0 ? "0m" : `${upcoming.length * 2}m`}
                  </div>
                  <div className="text-[10px] opacity-80">Est. wait</div>
                </div>
                <div className="rounded-2xl bg-background/15 p-3 text-center backdrop-blur">
                  <TrendingUp className="mx-auto h-4 w-4" />
                  <div className="mt-1 text-xl font-bold">{todayCount}</div>
                  <div className="text-[10px] opacity-80">Today</div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl gradient-hero p-8 text-primary-foreground shadow-elev"
            >
              <p className="text-xs uppercase tracking-widest opacity-80">Now serving</p>
              <div className="mt-3 text-7xl font-black opacity-30 md:text-8xl">—</div>
              <p className="mt-2 text-sm opacity-70">No order ready yet</p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-background/15 p-3 text-center backdrop-blur">
                  <Users className="mx-auto h-4 w-4" />
                  <div className="mt-1 text-xl font-bold">{inQueue}</div>
                  <div className="text-[10px] opacity-80">In queue</div>
                </div>
                <div className="rounded-2xl bg-background/15 p-3 text-center backdrop-blur">
                  <Clock className="mx-auto h-4 w-4" />
                  <div className="mt-1 text-xl font-bold">
                    {inQueue === 0 ? "0m" : `${inQueue * 2}m`}
                  </div>
                  <div className="text-[10px] opacity-80">Est. wait</div>
                </div>
                <div className="rounded-2xl bg-background/15 p-3 text-center backdrop-blur">
                  <TrendingUp className="mx-auto h-4 w-4" />
                  <div className="mt-1 text-xl font-bold">{todayCount}</div>
                  <div className="text-[10px] opacity-80">Today</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Right column ── */}
        <div className="space-y-5">
          {/* Crowd level */}
          <div className="rounded-3xl glass-strong p-6 shadow-elev">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="h-5 w-5 text-warning" />
              <h3 className="text-sm font-semibold">Crowd level</h3>
            </div>
            <div className="flex items-end gap-3">
              <div className="text-3xl font-bold">{crowd.label}</div>
              <div className="text-xs text-muted-foreground">Updated just now</div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["Low", "Medium", "High"] as const).map((l, i) => {
                const active = crowd.label === l;
                const cls =
                  i === 0
                    ? "bg-success text-success-foreground"
                    : i === 1
                      ? "bg-warning text-warning-foreground"
                      : "bg-destructive text-destructive-foreground";
                return (
                  <div
                    key={l}
                    className={`rounded-xl py-3 text-center text-xs font-semibold ${
                      active ? cls : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {l}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-muted">
              <motion.div
                key={crowd.pct}
                initial={{ width: 0 }}
                animate={{ width: crowd.pct }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-success via-warning to-destructive"
              />
            </div>
          </div>

          {/* Upcoming tokens */}
          <div className="rounded-3xl glass-strong p-6 shadow-elev">
            <h3 className="mb-3 text-sm font-semibold">Upcoming tokens</h3>
            <AnimatePresence>
              {withEta.length === 0 ? (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-4 text-center text-sm text-muted-foreground"
                >
                  No orders in queue right now.
                </motion.p>
              ) : (
                <div className="space-y-2">
                  {withEta.map((u, i) => (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between rounded-xl bg-muted/50 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-12 place-items-center rounded-lg bg-background font-mono text-sm font-bold">
                          {u.token}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{u.customer}</div>
                          <div className="text-xs text-muted-foreground">
                            {u.items} item{u.items !== 1 ? "s" : ""} ·{" "}
                            <span
                              className={`font-medium ${
                                u.status === "preparing" ? "text-warning" : "text-muted-foreground"
                              }`}
                            >
                              {u.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-primary">{u.eta}</div>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  );
}
