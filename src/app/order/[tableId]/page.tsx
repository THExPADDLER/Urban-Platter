"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Clock, Sparkles, Utensils } from "lucide-react";
import { useEffect, useMemo } from "react";
import { validateTableToken, createTableSession } from "@/lib/security";
import { useRestaurantStore } from "@/store/restaurant-store";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SecureTablePage() {
  const params = useParams<{ tableId: string }>();
  const search = useSearchParams();
  const setSession = useRestaurantStore((state) => state.setSession);
  const currentSession = useRestaurantStore((state) => state.session);
  const result = useMemo(() => validateTableToken(params.tableId, search.get("token")), [params.tableId, search]);
  const hasExpiredSession =
    currentSession?.tableId === params.tableId &&
    (!currentSession.isActive || new Date(currentSession.expiresAt).getTime() < Date.now());

  useEffect(() => {
    if (result.valid) setSession(createTableSession(params.tableId));
  }, [params.tableId, result.valid, setSession]);

  if (hasExpiredSession && !result.valid) {
    return (
      <AppShell compact mode="customer">
        <section className="grid min-h-[72vh] place-items-center px-4">
          <Card className="max-w-md p-8 text-center">
            <AlertTriangle className="mx-auto text-red-300" size={42} />
            <h1 className="mt-4 font-serif text-3xl">Session expired</h1>
            <p className="mt-3 text-cream/60">Your table session has expired. Please scan the QR again.</p>
          </Card>
        </section>
      </AppShell>
    );
  }

  if (!result.valid) {
    return (
      <AppShell compact mode="customer">
        <section className="grid min-h-[72vh] place-items-center px-4">
          <Card className="max-w-md p-8 text-center">
            <AlertTriangle className="mx-auto text-red-300" size={42} />
            <h1 className="mt-4 font-serif text-3xl">Invalid QR Code</h1>
            <p className="mt-3 text-cream/60">{result.reason}</p>
          </Card>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell compact mode="customer">
      <section className="relative mx-auto grid min-h-[78vh] max-w-6xl items-center gap-6 overflow-hidden px-4 py-10 lg:grid-cols-[1fr_390px]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm uppercase tracking-[0.3em] text-gold">{params.tableId}</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight sm:text-7xl">Your table is ready.</h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-cream/65">A secure Urban Platter session is active. Browse beautifully, add chef notes, pay by UPI and track your courses live.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/table-menu"><Utensils size={18} /> Begin ordering</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/track-order">Track order</Link></Button>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.92, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.12 }}>
          <Card className="overflow-hidden p-6">
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2.6, repeat: Infinity }} className="grid h-44 place-items-center rounded-[24px] border border-gold/30 bg-gradient-to-br from-gold/25 to-white/5 text-gold">
              <Sparkles size={62} />
            </motion.div>
            <CheckCircle2 className="mt-5 text-gold" size={38} />
            <h2 className="mt-4 font-serif text-3xl">Session validated</h2>
            <p className="mt-2 text-sm text-cream/58">Orders are linked to a session ID, device fingerprint and secure table token.</p>
            <div className="mt-5 rounded-2xl bg-gold/10 p-4 text-sm text-gold"><Clock className="mr-2 inline" size={16} /> Expires in 2 hours or when the bill is closed.</div>
          </Card>
        </motion.div>
      </section>
    </AppShell>
  );
}
