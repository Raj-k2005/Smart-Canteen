import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles, Flame, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { foodItems, type Category } from "@/lib/mock-data";
import { FoodCard } from "@/components/FoodCard";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

const filters: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "veg", label: "Veg" },
  { id: "non-veg", label: "Non-Veg" },
  { id: "snacks", label: "Snacks" },
  { id: "drinks", label: "Drinks" },
  { id: "fast-food", label: "Fast Food" },
];

function Dashboard() {
  const { user, apiMenuItems } = useAppStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");

  // Merge static items with any items added by admin via the backend
  const allItems = useMemo(() => [...foodItems, ...apiMenuItems], [apiMenuItems]);

  const filtered = useMemo(() => {
    return allItems.filter((f) => {
      const matchCat = cat === "all" || f.category === cat;
      const matchQ = !q || f.name.toLowerCase().includes(q.toLowerCase());
      return matchCat && matchQ;
    });
  }, [q, cat, allItems]);

  // True when the user is actively searching or filtering
  const isFiltering = q.trim() !== "" || cat !== "all";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      {/* Welcome */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl gradient-hero p-6 text-primary-foreground shadow-elev md:p-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm opacity-90">Good afternoon{user ? `, ${user.name.split(" ")[0]}` : ""} 👋</p>
            <h1 className="mt-1 text-2xl font-bold md:text-4xl">What are you craving today?</h1>
          </div>
          <div className="flex gap-2 text-xs">
            <div className="rounded-full bg-background/15 px-3 py-1.5 backdrop-blur">🔥 12 cooking now</div>
            <div className="rounded-full bg-background/15 px-3 py-1.5 backdrop-blur">⚡ 2m avg pickup</div>
          </div>
        </div>

        <div className="relative mt-6 max-w-xl">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search dishes, e.g. biryani, chai..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-12 rounded-2xl border-0 bg-background pl-11 text-foreground shadow-soft"
          />
        </div>
      </motion.section>

      {/* Filters */}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setCat(f.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              cat === f.id
                ? "gradient-hero text-primary-foreground shadow-glow"
                : "glass hover:bg-accent"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── Filtered / search results view ── */}
      {isFiltering ? (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {q.trim()
                ? `Results for "${q}"`
                : filters.find((f) => f.id === cat)?.label}
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{filtered.length} items</span>
              <button
                onClick={() => { setQ(""); setCat("all"); }}
                className="text-xs font-medium text-primary hover:underline"
              >
                Clear
              </button>
            </div>
          </div>
          {filtered.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((item, i) => (
                <FoodCard key={item.id} item={item} index={i} />
              ))}
            </div>
          ) : (
            <div className="grid place-items-center rounded-3xl glass p-16 text-center">
              <div className="text-5xl">🍽️</div>
              <p className="mt-4 text-base font-semibold">Nothing matches</p>
              <p className="text-sm text-muted-foreground">Try a different search or filter.</p>
            </div>
          )}
        </section>
      ) : (
        /* ── Default browse view ── */
        <>
          {/* AI Recommended */}
          <section className="mt-10">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Recommended for you</h2>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">AI</span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {allItems.slice(0, 4).map((item, i) => (
                <FoodCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </section>

          {/* Popular */}
          <section className="mt-12">
            <div className="mb-4 flex items-center gap-2">
              <Flame className="h-5 w-5 text-destructive" />
              <h2 className="text-xl font-bold">Popular now</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {allItems.filter((f) => f.popular).map((item, i) => (
                <FoodCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </section>

          {/* All dishes */}
          <section className="mt-12">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">All dishes</h2>
              <span className="text-sm text-muted-foreground">{allItems.length} items</span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {allItems.map((item, i) => (
                <FoodCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </section>

          {/* Recently ordered */}
          <section className="mt-12">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Order again</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {allItems.slice(4, 8).map((item, i) => (
                <FoodCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
