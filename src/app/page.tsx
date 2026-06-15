import Link from "next/link";
import { ArrowRight, ChefHat, Clock, MapPin, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { menuItems } from "@/lib/data";
import { currency } from "@/lib/utils";

const ambience = [
  {
    title: "Matte black dining room",
    text: "Low light, polished brass, quiet tables and service designed around conversation.",
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Open kitchen theatre",
    text: "Guests feel the rhythm of flame, plating and quiet coordination from the dining room.",
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Private table service",
    text: "Attentive service, generous spacing and a calm pace make each table feel personal.",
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
          <Badge><Sparkles size={14} /> Urban Platter</Badge>
          <h1 className="mt-6 max-w-4xl font-serif text-5xl leading-tight text-cream md:text-8xl">Urban Platter</h1>
          <p className="mt-4 text-2xl text-gold">Fine Dining, Reimagined.</p>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-cream/74">
            An intimate fine-dining room shaped by low light, warm service, seasonal plates and the quiet rhythm of a modern kitchen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="#signature">Explore the menu <ArrowRight size={18} /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="#experience">Explore ambience</Link></Button>
          </div>
        </div>
      </section>

      <section id="experience" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge>Ambience</Badge>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">Designed for long, beautiful evenings</h2>
          </div>
            <p className="max-w-xl text-cream/58">A warm dining room, polished service and carefully paced courses for unhurried evenings.</p>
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
            <Badge>Hospitality</Badge>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">Service that feels effortless</h2>
            <p className="mt-4 leading-8 text-cream/62">
              From the first pour of water to the final bill, Urban Platter is built around attentive floor service, elegant pacing and a menu that rewards curiosity.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Flow icon={Sparkles} title="Seasonal tasting notes" text="A concise menu led by fragrant spices, slow-cooked sauces and refined plating." />
            <Flow icon={ChefHat} title="Chef-led kitchen" text="Each plate is prepared with timing, balance and the theatre of an open kitchen." />
            <Flow icon={Clock} title="Unhurried pacing" text="Courses arrive with enough space for conversation, celebration and comfort." />
            <Flow icon={MapPin} title="Private table feel" text="Soft lighting, generous seating and quiet service make every table feel personal." />
          </div>
        </div>
      </section>

      <section id="signature" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge>Signature plates</Badge>
            <h2 className="mt-3 font-serif text-4xl md:text-5xl">A menu made to browse slowly</h2>
          </div>
            <Button asChild variant="outline"><Link href="/menu">View full menu</Link></Button>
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
            <p className="mt-3 max-w-2xl text-cream/60">Open daily from 11:00 to 23:30. Designed for fine dining, warm hosting and memorable evenings.</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-cream/58">
              <span className="rounded-full border border-white/10 px-4 py-2"><Clock className="mr-2 inline text-gold" size={15} /> 11:00 - 23:30</span>
              <span className="rounded-full border border-white/10 px-4 py-2"><ChefHat className="mr-2 inline text-gold" size={15} /> Chef-led kitchen</span>
            </div>
          </div>
          <div className="min-h-64 rounded-lg border border-gold/25 bg-[url('https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=80')] bg-cover bg-center" />
        </Card>
      </section>
    </AppShell>
  );
}

function Flow({ icon: Icon, title, text }: { icon: typeof Sparkles; title: string; text: string }) {
  return (
    <Card className="p-5">
      <Icon className="text-gold" size={24} />
      <h3 className="mt-4 font-serif text-2xl">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-cream/58">{text}</p>
    </Card>
  );
}
