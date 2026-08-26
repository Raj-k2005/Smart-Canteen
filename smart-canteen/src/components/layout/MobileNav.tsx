import { Link, useRouterState } from "@tanstack/react-router";
import { Home, UtensilsCrossed, ShoppingBag, Activity, User as UserIcon, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/store/app-store";

export function MobileNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const user = useAppStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const studentItems = [
    { to: "/",          icon: Home,            label: "Home"    },
    { to: "/dashboard", icon: UtensilsCrossed, label: "Menu"    },
    { to: "/cart",      icon: ShoppingBag,     label: "Cart"    },
    { to: "/track",     icon: Activity,        label: "Track"   },
    { to: "/profile",   icon: UserIcon,        label: "Profile" },
  ] as const;

  const adminItems = [
    { to: "/",          icon: Home,            label: "Home"    },
    { to: "/dashboard", icon: UtensilsCrossed, label: "Menu"    },
    { to: "/queue",     icon: Activity,        label: "Queue"   },
    { to: "/admin",     icon: ShieldCheck,     label: "Admin"   },
    { to: "/profile",   icon: UserIcon,        label: "Profile" },
  ] as const;

  const items = isAdmin ? adminItems : studentItems;

  return (
    <nav className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 md:hidden">
      <div className="glass-strong flex items-center justify-around rounded-2xl px-2 py-2 shadow-elev">
        {items.map(({ to, icon: Icon, label }) => {
          const active = path === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium transition ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "scale-110" : ""} transition-transform`} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
