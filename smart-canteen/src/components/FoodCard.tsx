import { motion } from "framer-motion";
import { Star, Plus, Heart, Clock } from "lucide-react";
import type { FoodItem } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";
import { toast } from "sonner";

export function FoodCard({ item, index = 0 }: { item: FoodItem; index?: number }) {
  const { addToCart, favorites, toggleFavorite, user } = useAppStore();
  const isFav = favorites.includes(item.id);
  const isAdmin = user?.role === "admin";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl glass shadow-soft hover:shadow-elev transition-shadow"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {item.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground shadow-glow">
            {item.tag}
          </span>
        )}

        {/* Favorite — hidden for admin */}
        {!isAdmin && (
          <button
            onClick={() => toggleFavorite(item.id)}
            aria-label="Favorite"
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full glass-strong transition hover:scale-110"
          >
            <Heart
              className={`h-4 w-4 ${isFav ? "fill-destructive text-destructive" : "text-foreground"}`}
            />
          </button>
        )}

        {!item.available && (
          <div className="absolute inset-0 grid place-items-center bg-background/70 backdrop-blur-sm">
            <span className="rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-destructive-foreground">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-semibold">{item.name}</h3>
          <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-success/10 px-1.5 py-0.5 text-[11px] font-semibold text-success">
            <Star className="h-3 w-3 fill-current" />
            {item.rating}
          </div>
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground">{item.description}</p>

        <div className="flex items-center justify-between pt-1">
          <div>
            <div className="text-base font-bold">₹{item.price}</div>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Clock className="h-3 w-3" /> {item.prepTime} min
            </div>
          </div>

          {/* Add to cart — hidden for admin */}
          {!isAdmin ? (
            <button
              disabled={!item.available}
              onClick={() => {
                addToCart(item);
                toast.success(`${item.name} added to cart`);
              }}
              className="grid h-9 w-9 place-items-center rounded-xl gradient-hero text-primary-foreground shadow-glow transition hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              <Plus className="h-4 w-4" />
            </button>
          ) : (
            /* Admin sees a view-only price badge instead */
            <span className="rounded-xl bg-muted px-2.5 py-1.5 text-[10px] font-semibold text-muted-foreground">
              View only
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
