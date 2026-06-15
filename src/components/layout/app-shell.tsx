"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChefHat, LayoutDashboard, LogOut, ShoppingBag, ShieldCheck, Utensils } from "lucide-react";
import { useRestaurantStore, selectCartWithMandatoryWater } from "@/store/restaurant-store";
import { Button } from "@/components/ui/button";

type ShellMode = "landing" | "customer" | "admin" | "staff";

export function AppShell({
  children,
  compact = false,
  mode = "customer",
}: {
  children: React.ReactNode;
  compact?: boolean;
  mode?: ShellMode;
}) {
  const cartCount = useRestaurantStore((state) => selectCartWithMandatoryWater(state.cart).reduce((sum, entry) => sum + entry.quantity, 0));
  const navLinks = {
    landing: [],
    customer: [
      ["Menu", "/menu"],
      ["Track order", "/track-order"],
    ],
    admin: [
      ["Overview", "/restaurent-control-room/admin"],
      ["Orders", "/restaurent-control-room/admin/orders"],
      ["Menu", "/restaurent-control-room/admin/menu"],
      ["Tables", "/restaurent-control-room/admin/tables"],
      ["Analytics", "/restaurent-control-room/admin/analytics"],
      ["Staff", "/restaurent-control-room/admin/staff"],
      ["Settings", "/restaurent-control-room/admin/settings"],
    ],
    staff: [
      ["Waiter", "/restaurent-control-room/waiter"],
      ["Kitchen", "/restaurent-control-room/kitchen"],
      ["Cashier", "/restaurent-control-room/cashier"],
    ],
  } satisfies Record<ShellMode, string[][]>;

  const portalBadge = {
    landing: "Restaurant platform",
    customer: "Table ordering",
    admin: "Admin portal",
    staff: "Staff operations",
  }[mode];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(212,175,55,0.18),transparent_28%),#0F0F0F] text-cream">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/65 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href={mode === "admin" ? "/restaurent-control-room/admin" : mode === "staff" ? "/restaurent-control-room" : "/"} className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              {mode === "admin" ? <LayoutDashboard size={20} /> : mode === "staff" ? <Utensils size={20} /> : <ChefHat size={20} />}
            </span>
            <span>
              <span className="block font-serif text-xl leading-none text-cream">Urban Platter</span>
              <span className="text-xs uppercase tracking-[0.28em] text-gold">{portalBadge}</span>
            </span>
          </Link>
          {!compact && (
            <div className="order-3 flex w-full items-center gap-2 overflow-x-auto pt-2 md:order-none md:w-auto md:pt-0">
              {navLinks[mode].map(([label, href]) => (
                <Link key={href} className="shrink-0 rounded-full px-3 py-2 text-sm text-cream/75 hover:bg-white/5 hover:text-gold" href={href}>
                  {label}
                </Link>
              ))}
            </div>
          )}
          {mode === "customer" ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/cart">
                <ShoppingBag size={16} /> {cartCount}
              </Link>
            </Button>
          ) : mode === "landing" ? (
            <div className="h-9" />
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={mode === "admin" ? "/restaurent-control-room/admin" : "/restaurent-control-room/kitchen"}>{mode === "admin" ? "Admin" : "Staff"}</Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href="/api/staff/logout"><LogOut size={16} /> Logout</Link>
              </Button>
            </div>
          )}
        </nav>
      </header>
      <motion.main initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        {children}
      </motion.main>
      <footer className="border-t border-white/10 px-4 py-8 text-center text-sm text-cream/50">
        <ShieldCheck className="mx-auto mb-2 text-gold" size={18} />
        {mode === "landing" ? "Urban Platter - Fine Dining, Reimagined." : "Secure QR sessions expire after 2 hours or when the cashier closes the table."}
      </footer>
    </div>
  );
}
