"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BellRing, CheckCircle2, Clock, Droplets, Plus, ReceiptText, ShoppingBag, Trash2, UserRound } from "lucide-react";
import { useRestaurantStore } from "@/store/restaurant-store";
import { demoOrders } from "@/lib/data";
import { OrderStatus } from "@/lib/types";
import { cn, currency } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const statuses: OrderStatus[] = ["Payment Pending", "Payment Verifying", "Order Accepted", "Preparing", "Ready", "Served"];

export function TrackView() {
  const currentOrder = useRestaurantStore((state) => state.currentOrder);
  const demoOrderVisible = useRestaurantStore((state) => state.demoOrderVisible);
  const clearCurrentOrder = useRestaurantStore((state) => state.clearCurrentOrder);
  const order = currentOrder ?? (demoOrderVisible ? demoOrders[0] : undefined);
  const [serviceNotice, setServiceNotice] = useState("");
  const activeIndex = order ? Math.max(0, statuses.indexOf(order.status)) : 0;
  const pct = order ? ((activeIndex + 1) / statuses.length) * 100 : 0;
  const requests = useMemo(() => [
    { label: "Call Waiter", icon: UserRound, message: `Waiter alert sent for ${order?.tableId ?? "your table"}. Someone will be with you shortly.` },
    { label: "Request Water", icon: Droplets, message: `Water request sent to waiter for ${order?.tableId ?? "your table"}.` },
    { label: "Request Bill", icon: ReceiptText, message: "Bill request sent. Your full table bill is visible below for cashier verification." },
  ], [order?.tableId]);

  if (!order) {
    return (
      <AppShell mode="customer">
        <section className="mx-auto max-w-4xl px-4 py-10">
          <Card className="grid min-h-[28rem] place-items-center p-8 text-center">
            <div>
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2.4, repeat: Infinity }} className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold">
                <ShoppingBag size={34} />
              </motion.div>
              <h1 className="mt-5 font-serif text-4xl">No live order right now</h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-cream/58">
                The demo order has been cleared. Scan your table QR or place a fresh dine-in order to start live tracking again.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild><Link href="/table-menu">Browse menu</Link></Button>
                <Button asChild variant="outline"><Link href="/">Back to restaurant</Link></Button>
              </div>
            </div>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell mode="customer">
      <section className="mx-auto max-w-5xl px-4 py-10">
        <Card className="overflow-hidden p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-gold">{order.id} - {order.tableId}</p>
              <h1 className="mt-2 font-serif text-4xl">Live order tracking</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {!currentOrder ? (
                <Button variant="outline" onClick={clearCurrentOrder}>
                  <Trash2 size={16} /> Clear demo order
                </Button>
              ) : null}
              <motion.div animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 1.8, repeat: Infinity }} className="rounded-2xl bg-gold/10 px-4 py-3 text-gold">
                <Clock className="mb-1 inline" size={16} /> Approx Delivery: {order.estimatedMinutes} mins remaining
              </motion.div>
            </div>
          </div>
          <div className="relative mt-8 h-3 overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-gold to-[#f5d76e]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9 }} />
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-6">
            {statuses.map((status, index) => (
              <motion.div key={status} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className="relative">
                <div className={cn("rounded-2xl border p-4 text-sm", index <= activeIndex ? "border-gold/40 bg-gold/10 text-gold" : "border-white/10 text-cream/45")}>
                  <CheckCircle2 size={18} className="mb-3" /> {status}
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Order details</h2>
            <div className="mt-3 rounded-2xl border border-gold/20 bg-gold/5 p-3 text-sm text-gold">
              Payment: {order.paymentTiming === "PAY_AT_END" ? "Pay at the end" : "Prepay now"} - {order.paymentMethod === "CASH_AT_END" ? "Cash" : "UPI"}
            </div>
            <div className="mt-4 space-y-3">
              {order.items.map((entry) => (
                <div key={entry.item.id} className="flex justify-between border-b border-white/10 pb-3 text-sm">
                  <span>{entry.quantity} x {entry.item.name}<span className="block text-cream/45">{entry.notes.join(", ")}</span></span>
                  <span className="text-gold">{currency(entry.item.price * entry.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-bold text-gold"><span>Total</span><span>{currency(order.grandTotal)}</span></div>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Service</h2>
            {serviceNotice ? <p className="mt-3 rounded-lg border border-gold/25 bg-gold/10 p-3 text-sm text-gold">{serviceNotice}</p> : null}
            <div className="mt-4 grid gap-3">
              {requests.map((request) => (
                <Button key={request.label} variant="outline" className="justify-start" onClick={() => setServiceNotice(request.message)}>
                  <request.icon size={16} /> {request.label}
                </Button>
              ))}
              <Button asChild className="justify-start">
                <Link href="/table-menu"><Plus size={16} /> Order more items</Link>
              </Button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-cream/50"><BellRing size={14} /> Waiter receives call, water, bill and pickup alerts.</p>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
