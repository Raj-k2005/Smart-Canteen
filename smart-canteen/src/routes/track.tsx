import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ChefHat,
  Bell,
  Package,
  QrCode,
  Clock,
  PartyPopper,
  History,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/track")({
  component: TrackPage,
});

const steps = [
  { key: "placed",    label: "Order placed",     icon: CheckCircle2 },
  { key: "preparing", label: "Preparing",         icon: ChefHat },
  { key: "ready",     label: "Ready for pickup",  icon: Bell },
  { key: "completed", label: "Completed",         icon: Package },
] as const;

function TrackPage() {
  const { activeOrder, advanceOrder, user } = useAppStore();
  const [elapsed, setElapsed] = useState(0);
  const notifiedRef = useRef(false);

  // Countdown timer
  useEffect(() => {
    if (!activeOrder) return;
    const t = setInterval(
      () => setElapsed(Math.floor((Date.now() - activeOrder.placedAt) / 1000)),
      1000,
    );
    return () => clearInterval(t);
  }, [activeOrder]);

  // Fire notification + toast when status becomes "completed"
  useEffect(() => {
    if (activeOrder?.status === "completed" && !notifiedRef.current) {
      notifiedRef.current = true;

      // In-app toast
      toast.success("Your order is ready for pickup!", {
        duration: 6000,
        description: `Token ${activeOrder.token} — head to Counter B`,
      });

      // Browser push notification (if permission granted)
      if (typeof window !== "undefined" && "Notification" in window) {
        const fire = () =>
          new Notification("SmartCanteen — Order Ready! 🎉", {
            body: `Token ${activeOrder.token} is ready. Head to Counter B.`,
            icon: "/favicon.ico",
          });

        if (Notification.permission === "granted") {
          fire();
        } else if (Notification.permission !== "denied") {
          Notification.requestPermission().then((p) => {
            if (p === "granted") fire();
          });
        }
      }
    }
    // Reset ref when a new order starts
    if (!activeOrder || activeOrder.status === "placed") {
      notifiedRef.current = false;
    }
  }, [activeOrder?.status]);

  // ── No active order ──────────────────────────────────────────────────────
  if (!activeOrder) {
    return (
      <main className="mx-auto grid min-h-[60vh] max-w-2xl place-items-center px-4 text-center">
        <div>
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-3xl glass shadow-soft">
            <Package className="h-9 w-9 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold">No active order</h1>
          <p className="mt-2 text-muted-foreground">
            Place an order to see live tracking here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/dashboard">
              <Button className="rounded-full gradient-hero text-primary-foreground shadow-glow">
                Browse menu
              </Button>
            </Link>
            <Link to="/order-history">
              <Button variant="outline" className="rounded-full">
                <History className="mr-1.5 h-4 w-4" /> Order history
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const currentIdx = steps.findIndex((s) => s.key === activeOrder.status);
  const isCompleted = activeOrder.status === "completed";
  const remaining = Math.max(0, activeOrder.eta * 60 - elapsed);
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">

      {/* ── Completion celebration overlay ── */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 overflow-hidden rounded-3xl bg-success/10 border border-success/30 p-8 text-center shadow-elev"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-success/20 text-success"
            >
              <PartyPopper className="h-10 w-10" />
            </motion.div>
            <h2 className="text-2xl font-bold text-success">Order Completed!</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your order <span className="font-semibold">{activeOrder.id}</span> has been
              completed. Head to Counter B to collect it.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-success/15 px-5 py-2 text-sm font-bold text-success">
              Token: {activeOrder.token}
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link to="/order-history">
                <Button className="rounded-full gradient-hero text-primary-foreground shadow-glow">
                  <History className="mr-1.5 h-4 w-4" /> View order history
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="rounded-full">
                  Order again
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Token hero ── */}
      <div
        className={`rounded-3xl p-8 text-center shadow-elev ${
          isCompleted
            ? "bg-success/10 border border-success/30"
            : "gradient-hero text-primary-foreground"
        }`}
      >
        <p className={`text-xs uppercase tracking-widest ${isCompleted ? "text-success/70" : "opacity-80"}`}>
          Your token
        </p>
        <motion.div
          key={activeOrder.token}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`mt-2 text-7xl font-black tracking-tight md:text-8xl ${isCompleted ? "text-success" : ""}`}
        >
          {activeOrder.token}
        </motion.div>
        <p className={`mt-2 text-sm ${isCompleted ? "text-muted-foreground" : "opacity-90"}`}>
          Order {activeOrder.id}
        </p>

        {!isCompleted && (
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-background/15 px-4 py-2 backdrop-blur">
            <Clock className="h-4 w-4" />
            <span className="font-mono text-sm font-semibold">{mm}:{ss}</span>
            <span className="text-xs opacity-80">remaining</span>
          </div>
        )}
      </div>

      {/* ── Progress stepper ── */}
      <div className="mt-8 rounded-3xl glass-strong p-6 shadow-elev md:p-10">
        <div className="relative">
          <div className="absolute left-0 right-0 top-5 h-1 rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full gradient-hero"
              initial={{ width: 0 }}
              animate={{ width: `${(currentIdx / (steps.length - 1)) * 100}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <div className="relative flex justify-between">
            {steps.map((s, i) => {
              const done = i <= currentIdx;
              return (
                <div key={s.key} className="flex flex-1 flex-col items-center text-center">
                  <motion.div
                    animate={done ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 0.4 }}
                    className={`grid h-11 w-11 place-items-center rounded-full transition ${
                      done
                        ? "gradient-hero text-primary-foreground shadow-glow"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <s.icon className="h-5 w-5" />
                  </motion.div>
                  <p className={`mt-3 text-xs font-medium ${done ? "" : "text-muted-foreground"}`}>
                    {s.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-muted/50 p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-background">
                <QrCode className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Show this at pickup counter</p>
                <p className="text-base font-bold">QR · {activeOrder.token}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-muted/50 p-5">
            <p className="text-xs text-muted-foreground">Pickup point</p>
            <p className="text-base font-bold">Counter B — Main Canteen</p>
            <p className="mt-1 text-xs text-muted-foreground">Skip the line. Walk straight in.</p>
          </div>
        </div>

        {/* Order items summary */}
        {activeOrder.items?.length > 0 && (
          <div className="mt-6 rounded-2xl bg-muted/50 p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Items ordered
            </p>
            <div className="space-y-1.5">
              {activeOrder.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span>{item.quantity}× {item.name}</span>
                  <span className="font-semibold">₹{item.price * item.quantity}</span>
                </div>
              ))}
              <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-sm font-bold">
                <span>Total</span>
                <span>₹{activeOrder.total}</span>
              </div>
            </div>
          </div>
        )}

        {!isCompleted && user?.role === "admin" && (
          <div className="mt-6 flex justify-center">
            <Button onClick={advanceOrder} variant="outline" className="rounded-full">
              Simulate next status →
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
