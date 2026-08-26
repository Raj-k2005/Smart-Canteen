import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2, Tag, CreditCard, Wallet, Smartphone, Clock, CheckCircle2, ShoppingBag } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

const slots = ["12:30 PM", "12:45 PM", "1:00 PM", "1:15 PM", "1:30 PM"];
const methods = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

function CartPage() {
  const navigate = useNavigate();
  const { cart, updateQty, removeFromCart, placeOrder, user } = useAppStore();

  // Admins cannot place orders
  useEffect(() => {
    if (user?.role === "admin") {
      navigate({ to: "/admin" });
    }
  }, [user, navigate]);

  if (user?.role === "admin") return null;
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [slot, setSlot] = useState(slots[0]);
  const [pay, setPay] = useState("upi");
  const [show, setShow] = useState(false);

  const subtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const discount = applied ? Math.round(subtotal * 0.1) : 0;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + tax;
  const prep = cart.reduce((m, c) => Math.max(m, c.prepTime), 0);

  const checkout = () => {
    if (!cart.length) return;
    setShow(true);
    setTimeout(() => {
      placeOrder(cart, total);
      setShow(false);
      navigate({ to: "/track" });
    }, 1800);
  };

  if (!cart.length) {
    return (
      <main className="mx-auto grid min-h-[60vh] max-w-2xl place-items-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-3xl glass shadow-soft">
            <ShoppingBag className="h-9 w-9 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">Add some dishes to get started.</p>
          <Link to="/dashboard">
            <Button className="mt-6 rounded-full gradient-hero text-primary-foreground shadow-glow">
              Browse menu
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <h1 className="text-3xl font-bold">Your cart</h1>
      <p className="mt-1 text-sm text-muted-foreground">{cart.length} item{cart.length > 1 ? "s" : ""} · Pickup window required</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-3">
          {cart.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-4 rounded-2xl glass p-4 shadow-soft"
            >
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">₹{item.price} each</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 rounded-full glass px-1 py-1">
                    <button onClick={() => updateQty(item.id, item.quantity - 1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-accent">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-6 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} className="grid h-7 w-7 place-items-center rounded-full gradient-hero text-primary-foreground">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="text-base font-bold">₹{item.price * item.quantity}</div>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Slot */}
          <div className="rounded-2xl glass p-5 shadow-soft">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">Pickup slot</h3>
              <span className="ml-auto text-xs text-muted-foreground">~{prep} min prep</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {slots.map((s) => (
                <button
                  key={s}
                  onClick={() => setSlot(s)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    slot === s ? "gradient-hero text-primary-foreground shadow-glow" : "border border-border hover:bg-accent"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="rounded-2xl glass p-5 shadow-soft">
            <h3 className="mb-3 text-sm font-semibold">Payment method</h3>
            <div className="grid grid-cols-3 gap-2">
              {methods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPay(m.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-xs font-medium transition ${
                    pay === m.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent"
                  }`}
                >
                  <m.icon className="h-5 w-5" />
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="h-fit space-y-4 rounded-2xl glass-strong p-6 shadow-elev lg:sticky lg:top-24">
          <h3 className="text-base font-semibold">Order summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{subtotal}</span></div>
            {applied && <div className="flex justify-between text-success"><span>Discount (10%)</span><span>−₹{discount}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Tax & fees</span><span>₹{tax}</span></div>
          </div>
          <div className="border-t border-border pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">Total</span>
              <span className="text-2xl font-bold">₹{total}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} className="pl-9" />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                if (!coupon.trim()) return;
                setApplied(true);
                toast.success("10% off applied");
              }}
            >
              Apply
            </Button>
          </div>

          <Button onClick={checkout} className="h-12 w-full rounded-xl gradient-hero text-base font-semibold text-primary-foreground shadow-glow hover:opacity-90">
            Place Order · ₹{total}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Pickup at {slot} · Token issued instantly</p>
        </aside>
      </div>

      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-3xl glass-strong p-10 text-center shadow-elev"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
                className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-success/15 text-success"
              >
                <CheckCircle2 className="h-10 w-10" />
              </motion.div>
              <h2 className="text-2xl font-bold">Order confirmed!</h2>
              <p className="mt-2 text-sm text-muted-foreground">Redirecting to live tracking...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
