import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { LogOut, Bell, Heart, ShoppingBag, Mail, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { foodItems } from "@/lib/mock-data";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

const history = [
  { id: "ORD-1037", date: "Yesterday · 12:42", items: "Paneer Tikka Wrap, Cold Coffee", total: 200, status: "Completed" },
  { id: "ORD-1024", date: "Mon · 1:15 PM", items: "Margherita Pizza", total: 180, status: "Completed" },
  { id: "ORD-1019", date: "Sat · 11:30 AM", items: "Veg Sandwich, Mango Lassi", total: 130, status: "Completed" },
];

function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, favorites } = useAppStore();
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [promos, setPromos] = useState(false);

  const favItems = foodItems.filter((f) => favorites.includes(f.id));
  const display = user ?? { name: "Guest User", email: "guest@campus.edu", role: "student" as const };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl gradient-hero p-8 text-primary-foreground shadow-elev"
      >
        <div className="flex flex-wrap items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-background/20 text-3xl font-black backdrop-blur">
            {display.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold md:text-3xl">{display.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm opacity-90">
              <Mail className="h-3.5 w-3.5" /> {display.email}
            </p>
            <span className="mt-2 inline-block rounded-full bg-background/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide capitalize backdrop-blur">
              {display.role}
            </span>
          </div>
          <Button
            variant="outline"
            className="rounded-full border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            onClick={() => {
              logout();
              toast.success("Logged out");
              navigate({ to: "/" });
            }}
          >
            <LogOut className="mr-1.5 h-4 w-4" /> Logout
          </Button>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {[
          { label: "Total orders", value: 28, icon: ShoppingBag },
          { label: "Favorites", value: favItems.length, icon: Heart },
          { label: "Reward points", value: 420, icon: Sparkles },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl glass p-5 shadow-soft">
            <s.icon className="h-5 w-5 text-primary" />
            <div className="mt-3 text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl glass p-6 shadow-soft">
          <h3 className="mb-4 text-base font-semibold">Order history</h3>
          <div className="space-y-3">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-muted/50 p-4">
                <div>
                  <div className="font-mono text-xs text-muted-foreground">{h.id}</div>
                  <div className="mt-0.5 text-sm font-semibold">{h.items}</div>
                  <div className="text-xs text-muted-foreground">{h.date}</div>
                </div>
                <div className="text-right">
                  <div className="text-base font-bold">₹{h.total}</div>
                  <span className="text-[11px] font-semibold text-success">{h.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl glass p-6 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <h3 className="text-base font-semibold">Notifications</h3>
            </div>
            <div className="space-y-4">
              {[
                { label: "Push notifications", state: push, set: setPush },
                { label: "Email updates", state: email, set: setEmail },
                { label: "Promotions & offers", state: promos, set: setPromos },
              ].map((n) => (
                <div key={n.label} className="flex items-center justify-between">
                  <span className="text-sm">{n.label}</span>
                  <Switch checked={n.state} onCheckedChange={n.set} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl glass p-6 shadow-soft">
            <div className="mb-4 flex items-center gap-2">
              <Heart className="h-4 w-4 text-destructive" />
              <h3 className="text-base font-semibold">Favorites</h3>
            </div>
            {favItems.length ? (
              <div className="space-y-2">
                {favItems.slice(0, 4).map((f) => (
                  <div key={f.id} className="flex items-center gap-3">
                    <img src={f.image} alt={f.name} className="h-10 w-10 rounded-lg object-cover" />
                    <div className="flex-1 text-sm font-medium">{f.name}</div>
                    <div className="text-sm font-bold">₹{f.price}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No favorites yet. Tap the heart on a dish.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
