import Link from "next/link";
import { ArrowRight, BadgeIndianRupee, BellRing, ChefHat, Clock, MapPin, QrCode, ShieldCheck, Sparkles, Utensils } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { menuItems, tables } from "@/lib/data";
import { currency } from "@/lib/utils";

const ambience = [
  {
    title: "Matte black dining room",
    text: "Low light, polished brass, quiet tables and service designed around conversation.",
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Open kitchen theatre",
    text: "Guests see the rhythm of the kitchen while staff run orders from a live queue.",
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Private table service",
    text: "Every table gets a secure QR session handled by waiter, cashier and kitchen roles.",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function Home() {
  return (
    <AppShell mode="landing">
      <section className="relative min-h-[88vh] overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,15,15,0.96),rgba(15,15,15,0.72),rgba(15,15,15,0.18)),url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2200&q=85')] bg-cover bg-center" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0F0F0F] to-transparent" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6">
          <Badge><Sparkles size={14} /> Luxury dine-in restaurant</Badge>
          <h1 className="mt-6 max-w-4xl font-serif text-5xl leading-tight text-cream md:text-8xl">Urban Platter</h1>
          <p className="mt-4 text-2xl text-gold">Scan. Order. Relax.</p>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-cream/74">
            A premium table-service restaurant where guests browse a curated menu from their seat, order in parts, request service, and settle one clean bill at the end.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href={tables[0].qrUrl}>Preview table QR flow <ArrowRight size={18} /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="#experience">Explore ambience</Link></Button>
          </div>
          <Link href="/restaurant-control-room" className="mt-8 inline-flex w-fit items-center gap-2 text-sm text-cream/45 hover:text-gold">
            <ShieldCheck size={15} /> Private restaurant control room
          </Link>
        </div>
      </section>

      <section id="experience" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge>Ambience</Badge>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">Designed for long, beautiful evenings</h2>
          </div>
          <p className="max-w-xl text-cream/58">The guest experience stays calm and premium while operations stay fast behind the scenes.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {ambience.map((item) => (
            <Card key={item.title} className="overflow-hidden">
              <div className="aspect-[4/3] bg-cover bg-center transition duration-500 hover:scale-[1.03]" style={{ backgroundImage: `url(${item.image})` }} />
              <div className="p-5">
                <h3 className="font-serif text-2xl">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-cream/58">{item.text}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Badge>How service flows</Badge>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">A real restaurant floor, not a basic dashboard</h2>
            <p className="mt-4 leading-8 text-cream/62">
              Waiter locks the table when guests sit. The table QR opens a secure session. Guests order now or add more later. Kitchen gets the queue. Waiter gets service and pickup alerts. Cashier settles prepaid, cash or UPI-at-end bills.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Flow icon={QrCode} title="Secure table QR" text="Tokenized QR session per table, not guessable public table URLs." />
            <Flow icon={Utensils} title="Order in parts" text="Guests can add more items, and all batches stay linked to one table bill." />
            <Flow icon={BellRing} title="Waiter alerts" text="Call waiter, water, bill and kitchen-ready pickup alerts go to waiter mobile." />
            <Flow icon={BadgeIndianRupee} title="Flexible payment" text="Razorpay, UPI now, cash at end or UPI at end are supported." />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge>Signature plates</Badge>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">A menu made to browse slowly</h2>
          </div>
          <Button asChild variant="outline"><Link href="/menu">View menu</Link></Button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {menuItems.slice(0, 3).map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${item.image})` }} />
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-2xl">{item.name}</h3>
                  <span className="text-gold">{currency(item.price)}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-cream/58">{item.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <Card className="grid gap-8 overflow-hidden p-6 md:grid-cols-[1fr_320px] md:p-8">
          <div>
            <Badge><MapPin size={14} /> Visit us</Badge>
            <h2 className="mt-3 font-serif text-4xl">12 Gold Avenue, Mumbai</h2>
            <p className="mt-3 max-w-2xl text-cream/60">Open daily from 11:00 to 23:30. Designed for fine dining, fast table service and a modern digital ordering experience.</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-cream/58">
              <span className="rounded-full border border-white/10 px-4 py-2"><Clock className="mr-2 inline text-gold" size={15} /> 11:00 - 23:30</span>
              <span className="rounded-full border border-white/10 px-4 py-2"><ChefHat className="mr-2 inline text-gold" size={15} /> Chef-led kitchen</span>
            </div>
          </div>
          <div className="grid place-items-center rounded-lg border border-gold/25 bg-cream p-6 text-black">
            <QrCode size={156} />
            <p className="mt-3 text-center text-sm font-semibold">Secure table QR demo</p>
          </div>
        </Card>
      </section>
    </AppShell>
  );
}

function Flow({ icon: Icon, title, text }: { icon: typeof QrCode; title: string; text: string }) {
  return (
    <Card className="p-5">
      <Icon className="text-gold" size={24} />
      <h3 className="mt-4 font-serif text-2xl">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-cream/58">{text}</p>
    </Card>
  );
}
