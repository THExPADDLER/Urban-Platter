import Link from "next/link";
import { ArrowRight, BadgeIndianRupee, ChefHat, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { tables } from "@/lib/data";

export default function Home() {
  return (
    <AppShell mode="landing">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,15,15,0.97),rgba(15,15,15,0.72),rgba(15,15,15,0.35)),url('https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1800&q=80')] bg-cover bg-center" />
        <div className="relative mx-auto grid min-h-[82vh] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_420px]">
          <div>
            <Badge><Sparkles size={14} /> Premium dine-in QR ordering</Badge>
            <h1 className="mt-6 max-w-3xl font-serif text-5xl leading-tight text-cream md:text-7xl">Urban Platter</h1>
            <p className="mt-4 text-2xl text-gold">Scan. Order. Relax.</p>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-cream/72">
              Secure table QR sessions, luxury menu browsing, UPI QR payments, cashier verification and live kitchen tracking for modern fine dining.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href={tables[4].qrUrl}>Try table QR flow <ArrowRight size={18} /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/admin">Open SaaS dashboard</Link></Button>
            </div>
          </div>
          <Card className="p-6">
            <div className="grid h-56 place-items-center rounded-lg border border-gold/30 bg-cream text-black">
              <QrCode size={150} />
            </div>
            <h2 className="mt-5 font-serif text-3xl">Secure QR example</h2>
            <p className="mt-2 text-sm text-cream/58">No public `/table/5` route. Every table URL carries a secure token and creates a temporary session.</p>
            <div className="mt-5 space-y-3 text-sm">
              <Feature icon={ShieldCheck} label="Token + expiry validation" />
              <Feature icon={BadgeIndianRupee} label="UPI QR payment queue" />
              <Feature icon={ChefHat} label="Realtime kitchen status model" />
            </div>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}

function Feature({ icon: Icon, label }: { icon: typeof ShieldCheck; label: string }) {
  return <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3"><Icon className="text-gold" size={18} /> {label}</div>;
}
