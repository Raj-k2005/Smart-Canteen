import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FoodItem } from "@/lib/mock-data";

export interface CartItem extends FoodItem {
  quantity: number;
}

export type Theme = "light" | "dark";
export type Role = "student" | "admin";

interface User {
  name: string;
  email: string;
  role: Role;
  token?: string;
}

export type OrderStatus = "placed" | "preparing" | "ready" | "completed";

export interface ActiveOrder {
  id: string;
  token: string;
  status: OrderStatus;
  placedAt: number;
  eta: number;
  total: number;
  items: { name: string; quantity: number; price: number }[];
}

export interface CompletedOrder {
  id: string;
  token: string;
  status: "completed";
  placedAt: number;   // ms timestamp
  completedAt: number; // ms timestamp
  total: number;
  items: { name: string; quantity: number; price: number }[];
}

// Shared admin-visible order list (admin drives status, customer reads it)
export interface AdminManagedOrder {
  id: string;
  token: string;
  customer: string;
  items: number;
  total: number;
  status: "pending" | "preparing" | "ready" | "completed";
  time: string;
  placedAt: number;
}

interface AppState {
  theme: Theme;
  toggleTheme: () => void;

  user: User | null;
  login: (u: User) => void;
  logout: () => void;

  cart: CartItem[];
  addToCart: (item: FoodItem) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;

  favorites: string[];
  toggleFavorite: (id: string) => void;

  // Customer's live order
  activeOrder: ActiveOrder | null;
  placeOrder: (items: CartItem[], total: number) => void;
  advanceOrder: () => void; // simulate button on track page

  // Completed order history (all users, persisted)
  orderHistory: CompletedOrder[];

  // Admin-managed orders — admin advances status here, customer reads it
  adminManagedOrders: AdminManagedOrder[];
  addAdminOrder: (order: AdminManagedOrder) => void;
  advanceAdminOrderStatus: (id: string) => void;

  /** Items added by admin via the backend — merged into the menu at runtime */
  apiMenuItems: FoodItem[];
  addApiMenuItem: (item: FoodItem) => void;
  removeApiMenuItem: (id: string) => void;
}

const STATUS_FLOW: OrderStatus[] = ["placed", "preparing", "ready", "completed"];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "light",
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", next === "dark");
        }
      },

      user: null,
      login: (u) => set({ user: u }),
      logout: () => set({ user: null }),

      cart: [],
      addToCart: (item) => {
        const existing = get().cart.find((c) => c.id === item.id);
        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
            ),
          });
        } else {
          set({ cart: [...get().cart, { ...item, quantity: 1 }] });
        }
      },
      removeFromCart: (id) => set({ cart: get().cart.filter((c) => c.id !== id) }),
      updateQty: (id, qty) => {
        if (qty <= 0) {
          set({ cart: get().cart.filter((c) => c.id !== id) });
        } else {
          set({ cart: get().cart.map((c) => (c.id === id ? { ...c, quantity: qty } : c)) });
        }
      },
      clearCart: () => set({ cart: [] }),

      favorites: [],
      toggleFavorite: (id) => {
        const f = get().favorites;
        set({ favorites: f.includes(id) ? f.filter((x) => x !== id) : [...f, id] });
      },

      // ── Active order ──────────────────────────────────────────────────────
      activeOrder: null,

      placeOrder: (items, total) => {
        const token = `T-${Math.floor(Math.random() * 90 + 10)}`;
        const id = `ORD-${Math.floor(Math.random() * 9000 + 1000)}`;
        const now = Date.now();
        const eta = Math.max(...items.map((i) => (i as CartItem & { prepTime: number }).prepTime ?? 10), 12);

        const activeOrder: ActiveOrder = {
          id,
          token,
          status: "placed",
          placedAt: now,
          eta,
          total,
          items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        };

        // Also register in admin-managed orders so admin can drive status
        const adminOrder: AdminManagedOrder = {
          id,
          token,
          customer: get().user?.name ?? "Guest",
          items: items.reduce((s, i) => s + i.quantity, 0),
          total,
          status: "pending",
          time: new Date(now).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
          placedAt: now,
        };

        set({
          activeOrder,
          adminManagedOrders: [adminOrder, ...get().adminManagedOrders],
        });
        get().clearCart();
      },

      // Simulate button — advances customer's own order (for demo/testing)
      advanceOrder: () => {
        const order = get().activeOrder;
        if (!order) return;
        const idx = STATUS_FLOW.indexOf(order.status);
        const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
        const updated = { ...order, status: next };
        set({ activeOrder: updated });

        if (next === "completed") {
          const completed: CompletedOrder = {
            ...order,
            status: "completed",
            completedAt: Date.now(),
          };
          set({ orderHistory: [completed, ...get().orderHistory] });
        }
      },

      // ── Order history ─────────────────────────────────────────────────────
      orderHistory: [],

      // ── Admin-managed orders ──────────────────────────────────────────────
      adminManagedOrders: [],

      addAdminOrder: (order) =>
        set((s) => ({ adminManagedOrders: [order, ...s.adminManagedOrders] })),

      advanceAdminOrderStatus: (id) => {
        const orders = get().adminManagedOrders;
        const target = orders.find((o) => o.id === id);
        if (!target) return;

        const adminFlow: AdminManagedOrder["status"][] = [
          "pending", "preparing", "ready", "completed",
        ];
        const idx = adminFlow.indexOf(target.status);
        if (idx === adminFlow.length - 1) return; // already completed
        const next = adminFlow[idx + 1];

        set({
          adminManagedOrders: orders.map((o) =>
            o.id === id ? { ...o, status: next } : o,
          ),
        });

        // Mirror status onto the customer's activeOrder if IDs match
        const active = get().activeOrder;
        if (active && active.id === id) {
          const customerStatus = next === "pending" ? "placed" : next as OrderStatus;
          const updated: ActiveOrder = { ...active, status: customerStatus };
          set({ activeOrder: updated });

          // When admin marks completed → save to history
          if (next === "completed") {
            const completed: CompletedOrder = {
              ...active,
              status: "completed",
              completedAt: Date.now(),
            };
            set({ orderHistory: [completed, ...get().orderHistory] });
          }
        }
      },

      // ── API menu items ────────────────────────────────────────────────────
      apiMenuItems: [],
      addApiMenuItem: (item) =>
        set((s) => ({ apiMenuItems: [...s.apiMenuItems, item] })),
      removeApiMenuItem: (id) =>
        set((s) => ({ apiMenuItems: s.apiMenuItems.filter((i) => i.id !== id) })),
    }),
    { name: "smartcanteen-store" },
  ),
);
