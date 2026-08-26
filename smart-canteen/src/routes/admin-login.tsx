import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, User as UserIcon, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/store/app-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
});

const API = "http://localhost:8000/api";

function AdminLoginPage() {
  const navigate = useNavigate();
  const login = useAppStore((s) => s.login);
  const user = useAppStore((s) => s.user);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Already logged in as admin — go straight to dashboard
  if (user?.role === "admin") {
    navigate({ to: "/admin" });
    return null;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim()) { setError("Username is required"); return; }
    if (!password) { setError("Password is required"); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.detail ?? "Invalid credentials");
        return;
      }

      if (data.user?.role !== "admin") {
        setError("Access denied. This login is for admins only.");
        return;
      }

      // Save user + JWT token into the store
      login({
        name: data.user.name,
        email: data.user.email,
        role: "admin",
        token: data.access,
      });

      toast.success(`Welcome, ${data.user.name}!`);
      navigate({ to: "/admin" });
    } catch {
      setError("Could not reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl glass-strong p-8 shadow-elev"
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl gradient-hero shadow-glow">
            <ShieldCheck className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold">Admin Portal</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Restricted access — authorised personnel only
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="username"
                placeholder="admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-9"
                autoComplete="username"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9"
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive"
            >
              {error}
            </motion.p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-xl gradient-hero text-primary-foreground shadow-glow hover:opacity-90"
          >
            {loading ? "Verifying…" : "Login to Admin"}
          </Button>
        </form>

        <div className="mt-6 flex items-center gap-2 rounded-xl bg-muted/60 px-4 py-3">
          <Sparkles className="h-4 w-4 shrink-0 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            Not an admin?{" "}
            <a href="/login" className="font-medium text-primary hover:underline">
              Student login →
            </a>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
