"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Plus, Search, ShoppingBag, SlidersHorizontal, Sparkles, Star, Timer } from "lucide-react";
import { categories, menuItems } from "@/lib/data";
import { MenuItem } from "@/lib/types";
import { cn, currency } from "@/lib/utils";
import { useRestaurantStore, selectCartTotals, selectCartWithMandatoryWater } from "@/store/restaurant-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const quickNotes = ["Less Spicy", "Extra Cheese", "No Onion", "No Garlic"];

export function MenuExperience({ orderingEnabled = false }: { orderingEnabled?: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [diet, setDiet] = useState<"all" | "veg" | "non-veg">("all");
  const [sort, setSort] = useState("popular");
  const [loading, setLoading] = useState(true);
  const [addedItem, setAddedItem] = useState<string | null>(null);
  const addToCart = useRestaurantStore((state) => state.addToCart);
  const favorites = useRestaurantStore((state) => state.favorites);
  const toggleFavorite = useRestaurantStore((state) => state.toggleFavorite);
  const storedCart = useRestaurantStore((state) => state.cart);
  const cart = orderingEnabled ? selectCartWithMandatoryWater(storedCart) : [];
  const cartCount = orderingEnabled ? cart.reduce((sum, entry) => sum + entry.quantity, 0) : 0;
  const totals = selectCartTotals(cart);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    return menuItems
      .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase()))
      .filter((item) => item.availability !== false && item.available !== false)
      .filter((item) => category === "all" || item.category === category)
      .filter((item) => diet === "all" || item.type === diet)
      .sort((a, b) => {
        if (sort === "low") return a.price - b.price;
        if (sort === "high") return b.price - a.price;
        return Number(b.popular) - Number(a.popular) || b.rating - a.rating;
      });
  }, [category, diet, query, sort]);

  function handleAdd(item: MenuItem, notes: string[]) {
    if (!orderingEnabled) return;
    addToCart(item, notes);
    setAddedItem(item.name);
    window.setTimeout(() => setAddedItem(null), 1300);
  }

  return (
    <section className="relative mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-6 overflow-hidden rounded-[28px] border border-gold/20 bg-[linear-gradient(135deg,rgba(212,175,55,0.24),rgba(255,255,255,0.06)),url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center p-5 shadow-2xl shadow-gold/10 sm:p-8"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/66 to-black/15" />
        <div className="relative max-w-2xl">
          <Badge><Sparkles size={14} /> Urban Platter Menu</Badge>
          <h1 className="mt-5 font-serif text-4xl leading-tight text-cream sm:text-6xl">{orderingEnabled ? "Order like the evening was designed for you." : "Explore our signature menu."}</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-cream/70 sm:text-base">
            {orderingEnabled
              ? "Browse signature plates, swipe categories, add chef notes and send everything to the kitchen without leaving the table."
              : "Browse starters, mains, drinks and desserts before you visit Urban Platter."}
          </p>
          <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 text-center text-xs text-cream/70">
            <div className="rounded-2xl border border-white/10 bg-black/35 p-3 backdrop-blur"><span className="block text-lg font-semibold text-gold">15m</span>Avg prep</div>
            <div className="rounded-2xl border border-white/10 bg-black/35 p-3 backdrop-blur"><span className="block text-lg font-semibold text-gold">4.8</span>Guest rating</div>
            <div className="rounded-2xl border border-white/10 bg-black/35 p-3 backdrop-blur"><span className="block text-lg font-semibold text-gold">Live</span>Kitchen sync</div>
          </div>
        </div>
      </motion.div>

      <div className="sticky top-[73px] z-30 -mx-4 border-y border-white/10 bg-black/72 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <CategoryPill active={category === "all"} onClick={() => setCategory("all")}>All</CategoryPill>
          {categories.map((entry) => (
            <CategoryPill key={entry.id} active={category === entry.id} onClick={() => setCategory(entry.id)}>{entry.name}</CategoryPill>
          ))}
        </div>
      </div>

      <div className="my-5 grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 text-cream/40" size={18} />
          <Input className="h-12 rounded-2xl pl-11" placeholder="Search dishes, drinks, ingredients..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <Card className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-4 lg:grid-cols-2">
          <div className="flex items-center gap-2 text-sm text-gold"><SlidersHorizontal size={16} /> Filters</div>
          <select className="h-10 rounded-xl border border-white/10 bg-black/50 px-3 text-sm text-cream" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="popular">Popular</option>
            <option value="low">Price low</option>
            <option value="high">Price high</option>
          </select>
          {(["all", "veg", "non-veg"] as const).map((entry) => (
            <button key={entry} onClick={() => setDiet(entry)} className={cn("rounded-full border px-3 py-2 text-xs capitalize transition", diet === entry ? "border-gold bg-gold text-black" : "border-white/10 bg-white/5 text-cream/70")}>{entry}</button>
          ))}
        </Card>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="overflow-hidden p-4">
              <Skeleton className="h-52" />
              <Skeleton className="mt-4 h-7 w-2/3" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-4/5" />
              <Skeleton className="mt-5 h-11 w-full rounded-full" />
            </Card>
          ))}
        </div>
      ) : (
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, index) => (
              <MenuCard
                key={item.id}
                item={item}
                index={index}
                isFavorite={favorites.includes(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
                onAdd={(notes) => handleAdd(item, notes)}
                orderingEnabled={orderingEnabled}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {orderingEnabled && addedItem && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-2xl border border-gold/30 bg-black/85 p-4 text-sm text-cream shadow-2xl shadow-gold/20 backdrop-blur-xl"
          >
            <span className="text-gold">Added:</span> {addedItem}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartCount > 0 && (
          <>
            <motion.div initial={{ scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }} className="fixed bottom-24 right-5 z-40 hidden sm:block">
              <Button asChild size="lg" className="h-16 w-16 rounded-full p-0">
                <Link href="/cart"><ShoppingBag size={22} /><span className="sr-only">Cart</span></Link>
              </Button>
            </motion.div>
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-black/88 p-3 backdrop-blur-xl">
              <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-cream">{cartCount} item{cartCount > 1 ? "s" : ""} in cart</p>
                  <p className="text-xs text-cream/50">Grand total {currency(totals.grandTotal)}</p>
                </div>
                <Button asChild><Link href="/cart">View cart</Link></Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}

function CategoryPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm transition",
        active ? "border-gold bg-gradient-to-r from-gold to-[#f5d76e] text-black shadow-lg shadow-gold/20" : "border-white/10 bg-white/5 text-cream/70",
      )}
    >
      {children}
    </button>
  );
}

function MenuCard({
  item,
  index,
  isFavorite,
  onFavorite,
  onAdd,
  orderingEnabled,
}: {
  item: MenuItem;
  index: number;
  isFavorite: boolean;
  onFavorite: () => void;
  onAdd: (notes: string[]) => void;
  orderingEnabled: boolean;
}) {
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [tapped, setTapped] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, scale: 0.94 }}
      transition={{ delay: index * 0.035, type: "spring", stiffness: 160, damping: 20 }}
      whileHover={{ y: -6 }}
      className="group overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.065] shadow-2xl shadow-black/30 backdrop-blur-xl"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => setTapped((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") setTapped((current) => !current);
        }}
        className="relative block h-56 w-full overflow-hidden text-left"
      >
        <motion.div
          animate={{ scale: tapped ? 1.08 : 1 }}
          className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
          style={{ backgroundImage: `url(${item.image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/20 to-transparent" />
        {orderingEnabled ? (
          <button type="button" onClick={(event) => { event.stopPropagation(); onFavorite(); }} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/55 text-gold backdrop-blur">
            <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
          </button>
        ) : null}
        <Badge className={cn("absolute left-3 top-3", item.type === "veg" ? "border-emerald-400/40 text-emerald-300" : "border-red-400/40 text-red-300")}>{item.type}</Badge>
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
          <h3 className="font-serif text-2xl text-cream">{item.name}</h3>
          <span className="rounded-full bg-gold px-3 py-1 text-sm font-bold text-black">{currency(item.price)}</span>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <p className="line-clamp-2 text-sm leading-6 text-cream/58">{item.description}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-cream/60">
          <span className="flex items-center gap-1"><Timer size={14} /> {item.preparationTime} min</span>
          <span className="flex items-center gap-1"><Star size={14} className="text-gold" /> {item.rating}</span>
          <span>Spice {".".repeat(item.spicyLevel || 1)}</span>
          <span className={cn((item.quantityAvailable ?? 99) <= (item.lowStockThreshold ?? 0) && "text-yellow-200")}>
            {(item.quantityAvailable ?? 0) <= (item.lowStockThreshold ?? -1) ? "Low stock" : `${item.quantityAvailable ?? "Live"} left`}
          </span>
        </div>
        {orderingEnabled ? (
          <>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {quickNotes.map((note) => (
                <button
                  key={note}
                  onClick={() => setSelectedNotes((current) => current.includes(note) ? current.filter((entry) => entry !== note) : [...current, note])}
                  className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs transition", selectedNotes.includes(note) ? "border-gold bg-gold/20 text-gold" : "border-white/10 text-cream/50")}
                >
                  {note}
                </button>
              ))}
            </div>
            <motion.div whileTap={{ scale: 0.96 }}>
              <Button className="w-full" onClick={() => onAdd(selectedNotes)} disabled={!item.availability}>
                <Plus size={16} /> {item.availability ? "Add to cart" : "Currently Unavailable"}
              </Button>
            </motion.div>
          </>
        ) : (
          <div className="rounded-2xl border border-gold/20 bg-gold/5 p-3 text-sm text-gold">
            Available for dine-in service
          </div>
        )}
      </div>
    </motion.article>
  );
}
