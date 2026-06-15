"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Droplets, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useRestaurantStore, selectCartTotals, selectCartWithMandatoryWater, MANDATORY_WATER_ITEM_ID } from "@/store/restaurant-store";
import { currency } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CartView() {
  const storedCart = useRestaurantStore((state) => state.cart);
  const cart = selectCartWithMandatoryWater(storedCart);
  const updateQuantity = useRestaurantStore((state) => state.updateQuantity);
  const remove = useRestaurantStore((state) => state.removeFromCart);
  const totals = selectCartTotals(cart);

  return (
    <AppShell mode="customer">
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-28 pt-8 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-gold">Table cart</p>
          <h1 className="mt-2 font-serif text-4xl">Your selections</h1>
          <div className="mt-6 grid gap-4">
            {!cart.length && (
              <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
                <Card className="grid min-h-80 place-items-center p-8 text-center">
                  <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2.4, repeat: Infinity }} className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold">
                    <ShoppingBag size={34} />
                  </motion.div>
                  <div>
                    <h2 className="mt-5 font-serif text-3xl">Your cart is waiting.</h2>
                    <p className="mt-2 max-w-sm text-cream/58">Add a signature plate or a chilled drink and your table order will come alive.</p>
                    <Button asChild className="mt-6"><Link href="/table-menu">Browse menu</Link></Button>
                  </div>
                </Card>
              </motion.div>
            )}
            {cart.map((entry, index) => (
              <motion.div key={entry.item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}>
                <Card className="grid gap-4 p-4 sm:grid-cols-[104px_1fr_auto]">
                  <div className="h-28 rounded-2xl bg-cover bg-center" style={{ backgroundImage: `url(${entry.item.image})` }} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-2xl">{entry.item.name}</h2>
                      {entry.item.id === MANDATORY_WATER_ITEM_ID && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-300/30 bg-sky-300/10 px-2 py-1 text-xs text-sky-200">
                          <Droplets size={12} /> Required
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-cream/55">{entry.notes.join(", ") || "No notes"}</p>
                    {entry.item.id === MANDATORY_WATER_ITEM_ID && (
                      <p className="mt-1 text-xs text-cream/45">One bottle is served by the waiter for every table order. Add more if needed.</p>
                    )}
                    <p className="mt-2 font-semibold text-gold">{currency(entry.item.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={entry.item.id === MANDATORY_WATER_ITEM_ID && entry.quantity <= 1}
                      onClick={() => updateQuantity(entry.item.id, entry.quantity - 1)}
                    >
                      <Minus size={15} />
                    </Button>
                    <motion.span key={entry.quantity} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="w-8 text-center">{entry.quantity}</motion.span>
                    <Button variant="outline" size="icon" onClick={() => updateQuantity(entry.item.id, entry.quantity + 1)}><Plus size={15} /></Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={entry.item.id === MANDATORY_WATER_ITEM_ID}
                      title={entry.item.id === MANDATORY_WATER_ITEM_ID ? "Required water bottle cannot be removed" : "Remove item"}
                      onClick={() => remove(entry.item.id)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
        <Card className="h-fit p-5 lg:sticky lg:top-28">
          <h2 className="font-serif text-2xl">Bill summary</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-cream/65"><span>Subtotal</span><span>{currency(totals.subtotal)}</span></div>
            <div className="flex justify-between text-cream/65"><span>GST 5%</span><span>{currency(totals.gst)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-bold text-gold"><span>Grand total</span><span>{currency(totals.grandTotal)}</span></div>
          </div>
          <Button asChild className="mt-6 w-full" size="lg" disabled={!cart.length}>
            <Link href="/payment">Proceed to pay</Link>
          </Button>
        </Card>
      </section>
    </AppShell>
  );
}
