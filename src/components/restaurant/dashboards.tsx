"use client";

import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  Bell,
  Check,
  Clock,
  CookingPot,
  CreditCard,
  Download,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import { categories, demoOrders, menuItems, restaurantSettings, serviceRequests, staffUsers, tables } from "@/lib/data";
import { DiningTable, ItemStatus, KitchenColumn, MenuItem, Order, OrderStatus, PaymentStatus, RestaurantSettings, ServiceRequest, StaffRole, StaffUser } from "@/lib/types";
import { canAccess, roleLabel } from "@/lib/rbac";
import { operationalStaffRoles } from "@/lib/staff-auth";
import { cn, currency, minutesFromNow } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const orderStatuses: OrderStatus[] = [
  "Payment Pending",
  "Payment Verifying",
  "Order Accepted",
  "Preparing",
  "Ready",
  "Served",
  "Cancelled",
];

const revenueData = [
  { hour: "12p", revenue: 8200, orders: 18 },
  { hour: "2p", revenue: 12400, orders: 25 },
  { hour: "4p", revenue: 6400, orders: 12 },
  { hour: "7p", revenue: 19200, orders: 34 },
  { hour: "9p", revenue: 17100, orders: 29 },
];

function seedToken() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);
}

function nextKitchenStatus(status: OrderStatus): OrderStatus {
  if (status === "Payment Verifying" || status === "Payment Pending") return "Order Accepted";
  if (status === "Order Accepted") return "Preparing";
  if (status === "Preparing") return "Ready";
  if (status === "Ready") return "Served";
  return status;
}

function toKitchenColumn(status: OrderStatus): KitchenColumn {
  if (status === "Order Accepted") return "Accepted";
  if (status === "Preparing") return "Preparing";
  if (status === "Ready") return "Ready";
  if (status === "Served") return "Served";
  return "New Orders";
}

function paymentPatch(paymentStatus: PaymentStatus): Partial<Order> {
  if (paymentStatus === "Verified") return { paymentStatus, status: "Order Accepted" };
  if (paymentStatus === "Rejected") return { paymentStatus, status: "Cancelled" };
  return { paymentStatus };
}

function billLines(order: Order) {
  return [
    `${restaurantSettings.restaurantName}`,
    restaurantSettings.address,
    `Table: ${order.tableId}`,
    `Order: ${order.id}`,
    `Date: ${new Date(order.createdAt).toLocaleString()}`,
    "",
    "Items",
    ...order.items.map((entry) => `${entry.quantity} x ${entry.item.name} - ${currency(entry.item.price * entry.quantity)}`),
    "",
    `Subtotal: ${currency(order.subtotal)}`,
    `GST: ${currency(order.gst)}`,
    `Service Charge: ${currency(order.serviceCharge ?? 0)}`,
    `Discount: ${currency(order.discount ?? 0)}`,
    `Grand Total: ${currency(order.grandTotal)}`,
    "Payment Method: UPI QR",
  ];
}

function printBill(order: Order) {
  const popup = window.open("", "_blank", "width=420,height=680");
  if (!popup) return;
  popup.document.write(`<pre style="font-family: Inter, Arial; padding: 24px; line-height: 1.6">${billLines(order).join("\n")}</pre>`);
  popup.document.close();
  popup.print();
}

function downloadBill(order: Order) {
  const doc = new jsPDF();
  doc.setFont("helvetica", "bold");
  doc.text(restaurantSettings.restaurantName, 20, 20);
  doc.setFont("helvetica", "normal");
  billLines(order).slice(1).forEach((line, index) => doc.text(line, 20, 32 + index * 7));
  doc.save(`${order.id}-bill.pdf`);
}

function statusClass(status: string) {
  if (status.includes("New") || status === "Pending") return "border-yellow-400/40 bg-yellow-400/10 text-yellow-200";
  if (status.includes("Verifying")) return "border-orange-400/40 bg-orange-400/10 text-orange-200";
  if (status === "Preparing") return "border-blue-400/40 bg-blue-400/10 text-blue-200";
  if (status === "Ready") return "border-emerald-400/40 bg-emerald-400/10 text-emerald-200";
  if (status === "Served") return "border-green-700/50 bg-green-900/30 text-green-200";
  if (status === "Cancelled" || status === "Rejected") return "border-red-400/40 bg-red-400/10 text-red-200";
  return "border-white/10 bg-white/5 text-cream/70";
}

export function AdminDashboard() {
  const [orders] = useState<Order[]>(demoOrders);
  const todayRevenue = orders.reduce((sum, order) => (order.status !== "Cancelled" ? sum + order.grandTotal : sum), 0);
  const topItem = menuItems[0]?.name ?? "No sales";
  const cards = [
    ["Today's Orders", String(orders.length)],
    ["Today's Revenue", currency(todayRevenue)],
    ["Pending Orders", String(orders.filter((order) => order.status.includes("Payment")).length)],
    ["Preparing Orders", String(orders.filter((order) => order.status === "Preparing").length)],
    ["Ready Orders", String(orders.filter((order) => order.status === "Ready").length)],
    ["Active Tables", String(tables.filter((table) => table.status === "occupied").length)],
    ["Top Selling Items", topItem],
  ];

  return (
    <AppShell mode="admin">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row">
          <div>
            <Badge>Super Admin</Badge>
            <h1 className="mt-3 font-serif text-4xl">Command center</h1>
          </div>
          <Button onClick={() => alert("Role guard active: admin-only controls are protected in production.")}>
            <ShieldCheck size={16} /> Role protected
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(([label, value]) => (
            <Metric key={label} label={label} value={value} />
          ))}
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Revenue today</h2>
            <Chart type="area" />
          </Card>
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Orders per hour</h2>
            <Chart type="bar" />
          </Card>
        </div>
      </section>
    </AppShell>
  );
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>(demoOrders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [table, setTable] = useState("all");

  const filtered = useMemo(
    () =>
      orders
        .filter((order) => {
          const haystack = `${order.id} ${order.tableId} ${order.customerName}`.toLowerCase();
          return haystack.includes(query.toLowerCase());
        })
        .filter((order) => status === "all" || order.status === status)
        .filter((order) => table === "all" || order.tableId === table),
    [orders, query, status, table],
  );

  function patchOrder(orderId: string, patch: Partial<Order>) {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, ...patch } : order)));
  }

  return (
    <ManagementPage title="All orders" subtitle="Search, cancel, refund, change status and view table history.">
      <Filters>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-cream/40" size={16} />
          <Input className="pl-9" placeholder="Search order, table, customer" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <select className="h-11 rounded-lg border border-white/10 bg-black/50 px-3 text-sm text-cream" value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | "all")}>
          <option value="all">All statuses</option>
          {orderStatuses.map((entry) => (
            <option key={entry} value={entry}>{entry}</option>
          ))}
        </select>
        <select className="h-11 rounded-lg border border-white/10 bg-black/50 px-3 text-sm text-cream" value={table} onChange={(event) => setTable(event.target.value)}>
          <option value="all">All tables</option>
          {tables.map((entry) => (
            <option key={entry.tableId} value={entry.tableId}>{entry.tableId}</option>
          ))}
        </select>
        <Button variant="outline" onClick={() => { setQuery(""); setStatus("all"); setTable("all"); }}>Reset</Button>
      </Filters>
      <OrderBoard
        orders={filtered}
        admin
        onStatus={(orderId, nextStatus) => patchOrder(orderId, { status: nextStatus })}
        onTimer={(orderId, minutes) => patchOrder(orderId, { estimatedMinutes: minutes })}
        onPayment={(orderId, nextPayment) => patchOrder(orderId, paymentPatch(nextPayment))}
      />
    </ManagementPage>
  );
}

export function AdminMenu() {
  const [items, setItems] = useState<MenuItem[]>(menuItems);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({ name: "", price: "299", category: categories[0].id });

  function addItem() {
    if (!draft.name.trim()) return;
    const newItem: MenuItem = {
      id: draft.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=900&q=80",
      name: draft.name,
      description: "New chef special added from the admin panel.",
      category: draft.category,
      type: "veg",
      spicyLevel: 1,
      price: Number(draft.price) || 299,
      preparationTime: 12,
      availability: true,
      available: true,
      quantityAvailable: 10,
      lowStockThreshold: 3,
      rating: 4.5,
      ingredients: ["Chef selection"],
    };
    setItems((current) => [newItem, ...current]);
    setDraft({ name: "", price: "299", category: categories[0].id });
    setShowAdd(false);
  }

  return (
    <ManagementPage title="Menu management" subtitle="Add, edit, upload image, price, availability and stock controls.">
      <div className="mb-5 flex flex-wrap gap-3">
        <Button onClick={() => setShowAdd((current) => !current)}><Plus size={16} /> Add menu item</Button>
        <Button variant="outline" onClick={() => setItems(menuItems)}>Reset demo menu</Button>
      </div>
      {showAdd && (
        <Card className="mb-5 grid gap-3 p-4 md:grid-cols-[1fr_160px_200px_auto]">
          <Input placeholder="Item name" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
          <Input placeholder="Price" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} />
          <select className="h-11 rounded-lg border border-white/10 bg-black/50 px-3 text-sm text-cream" value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}>
            {categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
          <Button onClick={addItem}>Save item</Button>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id} className="flex gap-4 p-4">
            <div className="h-24 w-24 shrink-0 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${item.image})` }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl">{item.name}</h3>
                  <p className="text-sm text-cream/50">{categories.find((cat) => cat.id === item.category)?.name} - {currency(item.price)}</p>
                </div>
                <Badge className={item.availability ? "border-emerald-400/30 text-emerald-300" : "border-gray-400/30 text-gray-300"}>
                  {item.availability ? "Available" : "Out of stock"}
                </Badge>
              </div>
              <div className="mt-3 grid gap-2 rounded-lg border border-white/10 bg-black/25 p-3 text-xs text-cream/65 sm:grid-cols-3">
                <span>Stock: <strong className="text-cream">{item.quantityAvailable ?? 0}</strong></span>
                <span>Low at: <strong className="text-cream">{item.lowStockThreshold ?? 0}</strong></span>
                {(item.quantityAvailable ?? 0) <= (item.lowStockThreshold ?? 0) && <span className="text-yellow-200">Low stock warning</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, price: entry.price + 25 } : entry)))}>
                  Edit price +25
                </Button>
                <Button size="sm" variant="outline" onClick={() => setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, quantityAvailable: (entry.quantityAvailable ?? 0) + 1, availability: true, available: true } : entry)))}>
                  + Stock
                </Button>
                <Button size="sm" variant="outline" onClick={() => setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, quantityAvailable: Math.max(0, (entry.quantityAvailable ?? 0) - 1), availability: (entry.quantityAvailable ?? 0) - 1 > 0, available: (entry.quantityAvailable ?? 0) - 1 > 0 } : entry)))}>
                  - Stock
                </Button>
                <Button size="sm" variant="outline" onClick={() => setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, availability: !entry.availability, available: !entry.availability } : entry)))}>
                  {item.availability ? "Mark out of stock" : "Enable"}
                </Button>
                <Button size="sm" variant="danger" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}>
                  <Trash2 size={14} /> Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </ManagementPage>
  );
}

export function AdminTables() {
  const [managedTables, setManagedTables] = useState<DiningTable[]>(tables);

  function updateTable(tableId: string, patch: Partial<DiningTable>) {
    setManagedTables((current) => current.map((table) => (table.tableId === tableId ? { ...table, ...patch } : table)));
  }

  function regenerate(table: DiningTable) {
    const secureToken = seedToken();
    updateTable(table.tableId, {
      secureToken,
      sessionExpiry: minutesFromNow(120),
      qrUrl: `/order/${table.tableId}?token=${secureToken}`,
    });
  }

  function downloadQr(table: DiningTable) {
    const blob = new Blob([`Urban Platter QR\n${location.origin}${table.qrUrl}\nToken: ${table.secureToken}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${table.tableId}-qr.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function createTable() {
    const next = managedTables.length + 1;
    const tableId = `TBL-${String(next).padStart(2, "0")}`;
    const secureToken = seedToken();
    setManagedTables((current) => [
      ...current,
      {
        tableId,
        tableNumber: next,
        secureToken,
        sessionExpiry: minutesFromNow(120),
        isActive: true,
        status: "available",
        qrUrl: `/order/${tableId}?token=${secureToken}`,
      },
    ]);
  }

  return (
    <ManagementPage title="Secure QR table management" subtitle="Generate QR, regenerate tokens, disable codes, download and close sessions.">
      <div className="mb-5 flex flex-wrap gap-3">
        <Button onClick={createTable}><Plus size={16} /> Create table</Button>
        <Button variant="outline" onClick={() => setManagedTables(tables)}>Reset demo tables</Button>
      </div>
      <h2 className="mb-3 font-serif text-2xl">Live table map</h2>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {managedTables.map((table) => (
          <Card key={`${table.tableId}-map`} className={cn("p-4", statusClass(table.status))}>
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl">{table.tableId}</span>
              <span className="text-xs uppercase">{table.status.replace("-", " ")}</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <span>Orders <strong className="block text-lg">{table.activeOrders ?? 0}</strong></span>
              <span>Bill <strong className="block text-lg">{currency(table.currentBill ?? 0)}</strong></span>
              <span>Time <strong className="block text-lg">{table.occupiedSince ? "44m" : "-"}</strong></span>
            </div>
          </Card>
        ))}
      </div>
      <h2 className="mb-3 font-serif text-2xl">QR controls</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {managedTables.map((table) => (
          <Card key={table.tableId} className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">{table.tableId}</h3>
              <Badge>{table.status}</Badge>
            </div>
            <div className={cn("my-5 grid h-32 place-items-center rounded-lg text-black", table.isActive ? "bg-cream" : "bg-red-200")}>
              <QrCode size={82} />
            </div>
            <p className="truncate text-xs text-cream/45">{table.qrUrl}</p>
            <select
              className="mt-3 h-10 w-full rounded-lg border border-white/10 bg-black/50 px-3 text-sm text-cream"
              value={table.status}
              onChange={(event) => updateTable(table.tableId, { status: event.target.value as DiningTable["status"] })}
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="preparing-bill">Preparing Bill</option>
              <option value="cleaning">Cleaning</option>
              <option value="reserved">Reserved</option>
            </select>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" onClick={() => regenerate(table)}><RefreshCw size={14} /> Token</Button>
              <Button size="sm" variant="outline" onClick={() => downloadQr(table)}><Download size={14} /> QR</Button>
              <Button size="sm" variant="outline" onClick={() => updateTable(table.tableId, { isActive: !table.isActive })}>
                {table.isActive ? "Disable" : "Enable"}
              </Button>
              <Button size="sm" variant="danger" onClick={() => setManagedTables((current) => current.filter((entry) => entry.tableId !== table.tableId))}>
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </ManagementPage>
  );
}

export function AdminAnalytics() {
  const [range, setRange] = useState("today");
  const multiplier = range === "month" ? 24 : range === "week" ? 7 : 1;
  const activeData = revenueData.map((entry) => ({ ...entry, revenue: entry.revenue * multiplier, orders: entry.orders * multiplier }));

  return (
    <ManagementPage title="Analytics" subtitle="Revenue, peak hours, table performance, top categories and preparation time.">
      <Filters>
        {["today", "week", "month"].map((entry) => (
          <Button key={entry} variant={range === entry ? "default" : "outline"} onClick={() => setRange(entry)} className="capitalize">
            {entry}
          </Button>
        ))}
      </Filters>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5"><h2 className="font-serif text-2xl">Revenue this {range}</h2><Chart type="area" data={activeData} /></Card>
        <Card className="p-5"><h2 className="font-serif text-2xl">Top categories</h2><Chart type="bar" data={activeData} /></Card>
        <Card className="p-5"><h2 className="font-serif text-2xl">Most profitable category</h2><PieAnalytics /></Card>
        <Card className="p-5"><h2 className="font-serif text-2xl">Peak hour heatmap</h2><Heatmap /></Card>
      </div>
    </ManagementPage>
  );
}

export function AdminSettings() {
  const [settings, setSettings] = useState<RestaurantSettings>(restaurantSettings);

  function update<K extends keyof RestaurantSettings>(key: K, value: RestaurantSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  return (
    <ManagementPage title="Restaurant settings" subtitle="Branding, billing, UPI, taxes, hours and staff permissions update instantly.">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="grid gap-4 p-5 md:grid-cols-2">
          <Field label="Restaurant Name"><Input value={settings.restaurantName} onChange={(event) => update("restaurantName", event.target.value)} /></Field>
          <Field label="Logo URL"><Input value={settings.logoUrl} onChange={(event) => update("logoUrl", event.target.value)} /></Field>
          <Field label="Theme Color"><Input value={settings.primaryColor} onChange={(event) => update("primaryColor", event.target.value)} /></Field>
          <Field label="Gold Accent"><Input value={settings.goldColor} onChange={(event) => update("goldColor", event.target.value)} /></Field>
          <Field label="UPI ID"><Input value={settings.upiId} onChange={(event) => update("upiId", event.target.value)} /></Field>
          <Field label="UPI QR"><Input value={settings.upiQrUrl} onChange={(event) => update("upiQrUrl", event.target.value)} /></Field>
          <Field label="GST %"><Input value={settings.gstPercentage} onChange={(event) => update("gstPercentage", Number(event.target.value))} /></Field>
          <Field label="Service Charge %"><Input value={settings.serviceChargePercentage} onChange={(event) => update("serviceChargePercentage", Number(event.target.value))} /></Field>
          <Field label="Currency"><Input value={settings.currency} onChange={(event) => update("currency", event.target.value as RestaurantSettings["currency"])} /></Field>
          <Field label="Default Prep Time"><Input value={settings.defaultPreparationTime} onChange={(event) => update("defaultPreparationTime", Number(event.target.value))} /></Field>
          <Field label="Open Hours"><Input value={settings.openHours} onChange={(event) => update("openHours", event.target.value)} /></Field>
          <Field label="Close Hours"><Input value={settings.closeHours} onChange={(event) => update("closeHours", event.target.value)} /></Field>
          <Field label="Contact Number"><Input value={settings.contactNumber} onChange={(event) => update("contactNumber", event.target.value)} /></Field>
          <Field label="Address"><Input value={settings.address} onChange={(event) => update("address", event.target.value)} /></Field>
        </Card>
        <div className="grid gap-5">
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Live preview</h2>
            <div className="mt-4 rounded-2xl border p-5" style={{ borderColor: settings.goldColor, background: settings.primaryColor }}>
              <p className="text-sm uppercase tracking-[0.25em]" style={{ color: settings.goldColor }}>{settings.upiId}</p>
              <h3 className="mt-2 font-serif text-3xl">{settings.restaurantName}</h3>
              <p className="mt-2 text-sm text-cream/60">{settings.address}</p>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Staff RBAC</h2>
            <div className="mt-4 space-y-3">
              {staffUsers.map((staff) => (
                <div key={staff.id} className="rounded-lg border border-white/10 p-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span>{staff.name}</span>
                    <Badge>{roleLabel(staff.role)}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-cream/45">Kitchen access: {canAccess(staff.role, "kitchen") ? "Yes" : "No"} - Billing access: {canAccess(staff.role, "billing") ? "Yes" : "No"}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </ManagementPage>
  );
}

export function AdminStaff() {
  const [accounts, setAccounts] = useState<StaffUser[]>([]);
  const [draft, setDraft] = useState({ name: "", userId: "", pin: "", role: "KITCHEN" as StaffRole });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [pinEditor, setPinEditor] = useState<{ id: string; name: string; pin: string } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadAccounts() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/staff/accounts", { cache: "no-store" });
    if (!response.ok) {
      setError("Unable to load staff accounts. Please login again as Admin or Super Admin.");
      setLoading(false);
      return;
    }
    const payload = (await response.json()) as { accounts: StaffUser[] };
    setAccounts(payload.accounts);
    setLoading(false);
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  async function createAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const response = await fetch("/api/staff/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const payload = (await response.json().catch(() => null)) as { account?: StaffUser; error?: string } | null;

    if (!response.ok || !payload?.account) {
      setError(payload?.error ?? "Unable to create staff account.");
      setSaving(false);
      return;
    }

    setAccounts((current) => [payload.account!, ...current]);
    setDraft({ name: "", userId: "", pin: "", role: "KITCHEN" });
    setShowCreate(false);
    setMessage(`Created login for staff ID ${payload.account.userId}. Share the 7 digit PIN with that staff member.`);
    setSaving(false);
  }

  async function changePin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pinEditor) return;
    setSaving(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/staff/accounts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pinEditor.id, pin: pinEditor.pin }),
    });
    const payload = (await response.json().catch(() => null)) as { account?: StaffUser; error?: string } | null;
    if (!response.ok || !payload?.account) {
      setError(payload?.error ?? "Unable to update PIN.");
      setSaving(false);
      return;
    }
    setAccounts((current) => current.map((account) => account.id === payload.account!.id ? payload.account! : account));
    setPinEditor(null);
    setMessage(`PIN changed for ${payload.account.name}.`);
    setSaving(false);
  }

  async function deleteAccount(account: StaffUser) {
    const response = await fetch(`/api/staff/accounts?id=${encodeURIComponent(account.id)}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Unable to delete this account.");
      return;
    }
    setAccounts((current) => current.filter((entry) => entry.id !== account.id));
  }

  return (
    <ManagementPage title="Staff user management" subtitle="Admin creates numeric staff IDs and 7 digit PINs for waiter, kitchen and cashier roles.">
      <div className="grid gap-5">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl">Active staff logins</h2>
              <p className="mt-1 text-sm text-cream/50">PINs are never displayed after creation. Only admin can change them.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setShowCreate(true)}><Plus size={16} /> Create staff</Button>
              <Button variant="outline" onClick={loadAccounts}>Refresh</Button>
            </div>
          </div>

          <div className="mt-5 grid gap-3">
            {loading ? <Card className="p-4 text-sm text-cream/55">Loading staff accounts...</Card> : null}
            {!loading && !accounts.length ? <Card className="p-4 text-sm text-cream/55">No staff accounts yet.</Card> : null}
            {accounts.map((account) => (
              <div key={account.id} className="rounded-lg border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl">{account.name}</h3>
                    <p className="text-sm text-cream/50">User ID {account.userId ?? account.username ?? "not-set"} - {account.active ? "Active" : "Disabled"}</p>
                  </div>
                  <Badge>{roleLabel(account.role)}</Badge>
                </div>
                <div className="mt-3 grid gap-2 text-xs text-cream/55 sm:grid-cols-3">
                  <span>Admin: <strong className="text-cream">{canAccess(account.role, "settings") ? "Yes" : "No"}</strong></span>
                  <span>Kitchen: <strong className="text-cream">{canAccess(account.role, "kitchen") ? "Yes" : "No"}</strong></span>
                  <span>Billing: <strong className="text-cream">{canAccess(account.role, "billing") ? "Yes" : "No"}</strong></span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => alert(`Staff user ID: ${account.userId ?? account.username}\nPIN is hidden. Admin can change it from this page.`)}>
                    Show user ID
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setPinEditor({ id: account.id, name: account.name, pin: "" })}>
                    Change PIN
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => deleteAccount(account)}>
                    <Trash2 size={14} /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {showCreate ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur">
          <Card className="w-full max-w-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-3xl">Create staff</h2>
                <p className="mt-1 text-sm text-cream/55">Set role, name, numeric user ID and a 7 digit PIN.</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowCreate(false)}>Close</Button>
            </div>
            <form className="mt-5 grid gap-4" onSubmit={createAccount}>
              <Field label="Role">
                <select className="h-11 rounded-lg border border-white/10 bg-black/50 px-3 text-sm text-cream" value={draft.role} onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value as StaffRole }))}>
                  {operationalStaffRoles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
                </select>
              </Field>
              <Field label="Staff Name">
                <Input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Chef Dev" />
              </Field>
              <Field label="Numeric User ID">
                <Input value={draft.userId} onChange={(event) => setDraft((current) => ({ ...current, userId: event.target.value.replace(/\D/g, "") }))} placeholder="400001" inputMode="numeric" autoComplete="off" />
              </Field>
              <Field label="7 digit PIN">
                <Input value={draft.pin} onChange={(event) => setDraft((current) => ({ ...current, pin: event.target.value.replace(/\D/g, "").slice(0, 7) }))} placeholder="1234567" type="password" inputMode="numeric" maxLength={7} autoComplete="new-password" />
              </Field>
              {error ? <p className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p> : null}
              <Button disabled={saving || !draft.name || !draft.userId || draft.pin.length !== 7}>
                {saving ? "Saving..." : "Save staff"}
              </Button>
            </form>
          </Card>
        </div>
      ) : null}

      {pinEditor ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur">
          <Card className="w-full max-w-md p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-3xl">Change PIN</h2>
                <p className="mt-1 text-sm text-cream/55">Only admin can change the PIN for {pinEditor.name}.</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setPinEditor(null)}>Close</Button>
            </div>
            <form className="mt-5 grid gap-4" onSubmit={changePin}>
              <Field label="New 7 digit PIN">
                <Input value={pinEditor.pin} onChange={(event) => setPinEditor((current) => current ? { ...current, pin: event.target.value.replace(/\D/g, "").slice(0, 7) } : current)} placeholder="7654321" type="password" inputMode="numeric" maxLength={7} />
              </Field>
              {error ? <p className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p> : null}
              <Button disabled={saving || pinEditor.pin.length !== 7}>{saving ? "Changing..." : "Change PIN"}</Button>
            </form>
          </Card>
        </div>
      ) : null}

      {message ? <p className="mt-5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-100">{message}</p> : null}
    </ManagementPage>
  );
}

export function WaiterDashboard() {
  const [managedTables, setManagedTables] = useState<DiningTable[]>(tables.map((table) => ({ ...table, status: "available", activeOrders: 0, currentBill: 0, occupiedSince: undefined })));
  const [requests, setRequests] = useState<ServiceRequest[]>([
    { id: "SR-CALL-07", tableId: "TBL-07", type: "Call Waiter", status: "new", createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString() },
    { id: "SR-WATER-03", tableId: "TBL-03", type: "Request Water", status: "new", createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
    { id: "SR-BILL-02", tableId: "TBL-02", type: "Request Bill", status: "acknowledged", createdAt: new Date(Date.now() - 9 * 60 * 1000).toISOString() },
  ]);
  const [readyOrders, setReadyOrders] = useState<Order[]>(demoOrders.filter((order) => order.status === "Ready" || order.kitchenColumn === "Ready"));
  const [notice, setNotice] = useState("Waiter mobile console ready");

  function updateTable(tableId: string, patch: Partial<DiningTable>) {
    setManagedTables((current) => current.map((table) => (table.tableId === tableId ? { ...table, ...patch } : table)));
  }

  function lockTable(table: DiningTable) {
    updateTable(table.tableId, {
      status: "occupied",
      activeOrders: 0,
      currentBill: 0,
      occupiedSince: new Date().toISOString(),
      isActive: true,
    });
    setNotice(`${table.tableId} locked for guest seating. QR session is ready for scan.`);
  }

  function markVacant(table: DiningTable) {
    updateTable(table.tableId, {
      status: "available",
      activeOrders: 0,
      currentBill: 0,
      occupiedSince: undefined,
      isActive: false,
    });
    setNotice(`${table.tableId} marked vacant after guest left.`);
  }

  return (
    <AppShell mode="staff">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row">
          <div>
            <Badge>Waiter mobile</Badge>
            <h1 className="mt-3 font-serif text-4xl">Floor service console</h1>
            <p className="mt-2 text-cream/55">Lock guest tables, receive waiter/water/bill alerts, collect ready food and mark tables vacant.</p>
          </div>
          <Button onClick={() => setNotice("Beep alert tested on waiter device.")}><Bell size={16} /> Test beep</Button>
        </div>

        <div className="mb-5 rounded-2xl border border-gold/20 bg-gold/10 p-3 text-sm text-gold">{notice}</div>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Table locking</h2>
            <p className="mt-1 text-sm text-cream/50">All tables start vacant. When guests sit, lock the table before they scan the QR.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {managedTables.map((table) => (
                <div key={table.tableId} className={cn("rounded-lg border p-4", statusClass(table.status))}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl">{table.tableId}</h3>
                    <Badge>{table.status.replace("-", " ")}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-cream/55">QR: {table.isActive ? "Active" : "Locked until waiter opens"}</p>
                  <div className="mt-4 grid gap-2">
                    <Button size="sm" disabled={table.status === "occupied"} onClick={() => lockTable(table)}>
                      Lock guest table
                    </Button>
                    <Button size="sm" variant="outline" disabled={table.status === "available"} onClick={() => markVacant(table)}>
                      Mark vacant
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-5">
            <Card className="p-5">
              <h2 className="font-serif text-2xl">Guest service alerts</h2>
              <div className="mt-4 grid gap-3">
                {requests.map((request) => (
                  <div key={request.id} className="rounded-lg border border-gold/20 bg-gold/5 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm">{request.type} - {request.tableId}</span>
                      <Badge>{request.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-cream/45">{Math.max(1, Math.round((Date.now() - new Date(request.createdAt).getTime()) / 60000))} min ago</p>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setRequests((current) => current.map((entry) => entry.id === request.id ? { ...entry, status: "acknowledged" } : entry))}>
                        Acknowledge
                      </Button>
                      <Button size="sm" onClick={() => setRequests((current) => current.map((entry) => entry.id === request.id ? { ...entry, status: "resolved" } : entry))}>
                        Done
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-serif text-2xl">Kitchen pickup alerts</h2>
              <p className="mt-1 text-sm text-cream/50">When kitchen marks completed, waiter collects and serves.</p>
              <div className="mt-4 grid gap-3">
                {readyOrders.length ? readyOrders.map((order) => (
                  <div key={order.id} className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 p-3">
                    <div className="flex justify-between gap-3">
                      <span>{order.tableId} - {order.id}<span className="block text-xs text-cream/45">Food prepared. Collect and serve.</span></span>
                      <Badge className="border-emerald-400/40 text-emerald-200">Ready</Badge>
                    </div>
                    <Button className="mt-3" size="sm" onClick={() => setReadyOrders((current) => current.filter((entry) => entry.id !== order.id))}>
                      Mark served
                    </Button>
                  </div>
                )) : <p className="rounded-lg border border-white/10 p-3 text-sm text-cream/50">No ready pickup alerts.</p>}
              </div>
            </Card>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

export function KitchenDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const groups = ["New Orders", "Accepted", "Preparing", "Ready", "Served"] as const;
  const [notice, setNotice] = useState("No orders till now. Kitchen queue is listening.");
  const [popupOrder, setPopupOrder] = useState<Order | null>(null);

  function patchOrder(orderId: string, patch: Partial<Order>) {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, ...patch } : order)));
  }

  function patchItem(orderId: string, lineId: string, status: ItemStatus) {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, items: order.items.map((entry) => (entry.lineId === lineId ? { ...entry, status } : entry)) }
          : order,
      ),
    );
  }

  function createIncomingOrder() {
    const source = demoOrders[1];
    const next: Order = {
      ...source,
      id: `UP-${Math.floor(2000 + Math.random() * 7000)}`,
      queueNumber: orders.length + 21,
      batchNumber: 2,
      tableId: "TBL-05",
      customerName: "Guest Table 5",
      kitchenColumn: "New Orders",
      status: "Payment Verifying",
      priority: "Rush",
      createdAt: new Date().toISOString(),
      items: source.items.map((entry, index) => ({ ...entry, lineId: `incoming-${Date.now()}-${index}`, status: "Pending" })),
    };
    setOrders((current) => [next, ...current]);
    setPopupOrder(next);
    setNotice(`SIREN: New order arrived for ${next.tableId}.`);
    window.setTimeout(() => setPopupOrder(null), 4500);
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Urban Platter Kitchen", { body: `${next.tableId} new order received.` });
    }
  }

  return (
    <AppShell mode="staff">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {popupOrder ? (
          <div className="fixed right-4 top-24 z-50 max-w-sm rounded-2xl border border-yellow-400/50 bg-yellow-400/15 p-4 text-yellow-100 shadow-2xl shadow-yellow-400/20 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.22em]">Kitchen siren</p>
            <h2 className="mt-2 font-serif text-2xl">New order received</h2>
            <p className="mt-1 text-sm">{popupOrder.tableId} - Queue #{popupOrder.queueNumber}</p>
          </div>
        ) : null}
        <div className="mb-6 flex items-center justify-between">
          <div><Badge>Kitchen Staff</Badge><h1 className="mt-3 font-serif text-4xl">Kitchen fireline</h1></div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => alert("Sound alert played.")}><Bell size={16} /> Test sound</Button>
            <Button onClick={createIncomingOrder}><Plus size={16} /> Simulate new order</Button>
          </div>
        </div>
        <div className="mb-4 rounded-2xl border border-gold/20 bg-gold/10 p-3 text-sm text-gold">{notice}</div>
        {!orders.length ? (
          <Card className="mb-5 grid min-h-52 place-items-center p-8 text-center">
            <div>
              <CookingPot className="mx-auto text-gold" size={42} />
              <h2 className="mt-4 font-serif text-3xl">No orders till now</h2>
              <p className="mt-2 max-w-md text-sm text-cream/55">When a customer places an order, this iPad screen will show a siren popup and the order will enter New Orders.</p>
            </div>
          </Card>
        ) : null}
        <div className="grid gap-5 xl:grid-cols-5">
          {groups.map((group) => (
            <Card
              key={group}
              className="min-h-96 p-4"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                const orderId = event.dataTransfer.getData("text/order-id");
                patchOrder(orderId, {
                  kitchenColumn: group,
                  status: group === "New Orders" ? "Payment Verifying" : group === "Accepted" ? "Order Accepted" : group,
                });
              }}
            >
              <h2 className="mb-4 flex items-center gap-2 font-serif text-2xl">
                <CookingPot className="text-gold" /> {group}
              </h2>
              <OrderBoard
                orders={orders.filter((order) => (order.kitchenColumn ?? "New Orders") === group)}
                kitchen
                onStatus={(orderId, status) => patchOrder(orderId, { status, kitchenColumn: toKitchenColumn(status) })}
                onTimer={(orderId, estimatedMinutes) => patchOrder(orderId, { estimatedMinutes })}
                onItemStatus={patchItem}
              />
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

export function CashierDashboard() {
  const [orders, setOrders] = useState<Order[]>(demoOrders);
  const [activeTables, setActiveTables] = useState<DiningTable[]>(tables);
  const [requests, setRequests] = useState<ServiceRequest[]>(serviceRequests);

  function patchOrder(orderId: string, patch: Partial<Order>) {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, ...patch } : order)));
  }

  return (
    <AppShell mode="staff">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6"><Badge>Cashier</Badge><h1 className="mt-3 font-serif text-4xl">Payments and table sessions</h1></div>
        <div className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
          <Card className="p-5">
            <h2 className="mb-4 font-serif text-2xl">UPI verification queue</h2>
            <OrderBoard
              orders={orders}
              cashier
              onPayment={(orderId, paymentStatus) => patchOrder(orderId, paymentPatch(paymentStatus))}
              onStatus={(orderId, status) => patchOrder(orderId, { status })}
            />
          </Card>
          <Card className="p-5">
            <h2 className="font-serif text-2xl">Active tables</h2>
            <div className="mt-4 grid gap-3">
              {activeTables.filter((table) => table.status !== "available").map((table) => (
                <div key={table.tableId} className="flex items-center justify-between rounded-lg border border-white/10 p-3">
                  <span>{table.tableId} - {table.status}<span className="block text-xs text-cream/45">Current bill {currency(table.currentBill ?? 0)}</span></span>
                  <Button size="sm" variant="outline" onClick={() => setActiveTables((current) => current.map((entry) => entry.tableId === table.tableId ? { ...entry, status: "available", isActive: false } : entry))}>
                    Close session
                  </Button>
                </div>
              ))}
            </div>
            <h2 className="mt-6 font-serif text-2xl">Service requests</h2>
            {requests.map((request) => (
              <div key={request.id} className="mt-3 rounded-lg border border-gold/20 bg-gold/5 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span>{request.type} - {request.tableId}</span>
                  <Badge>{request.status}</Badge>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setRequests((current) => current.map((entry) => entry.id === request.id ? { ...entry, status: "acknowledged" } : entry))}>
                    Acknowledge
                  </Button>
                  <Button size="sm" onClick={() => setRequests((current) => current.map((entry) => entry.id === request.id ? { ...entry, status: "resolved" } : entry))}>
                    Resolve
                  </Button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </section>
    </AppShell>
  );
}

function ManagementPage({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <AppShell mode="admin">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Badge>Admin</Badge>
          <h1 className="mt-3 font-serif text-4xl">{title}</h1>
          <p className="mt-2 text-cream/55">{subtitle}</p>
        </div>
        {children}
      </section>
    </AppShell>
  );
}

function Filters({ children }: { children: React.ReactNode }) {
  return <Card className="mb-5 grid gap-3 p-4 md:grid-cols-4">{children}</Card>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2 text-sm text-cream/60">
      {label}
      {children}
    </label>
  );
}

function OrderBoard({
  orders,
  admin,
  kitchen,
  cashier,
  onStatus,
  onTimer,
  onPayment,
  onItemStatus,
}: {
  orders: Order[];
  admin?: boolean;
  kitchen?: boolean;
  cashier?: boolean;
  onStatus?: (orderId: string, status: OrderStatus) => void;
  onTimer?: (orderId: string, minutes: number) => void;
  onPayment?: (orderId: string, status: PaymentStatus) => void;
  onItemStatus?: (orderId: string, lineId: string, status: ItemStatus) => void;
}) {
  if (!orders.length) {
    return <Card className="p-5 text-sm text-cream/55">No orders match this view.</Card>;
  }

  return (
    <div className="grid gap-4">
      {orders.map((order) => (
        <Card key={order.id} className="p-4" draggable={kitchen} onDragStart={(event) => event.dataTransfer.setData("text/order-id", order.id)}>
          <div className="flex justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-xl">#{order.queueNumber ?? "-"} {order.id}</h3>
                <Badge className={order.priority === "Rush" ? "border-red-400/40 text-red-200" : order.priority === "High" ? "border-yellow-400/40 text-yellow-200" : ""}>{order.priority ?? "Normal"}</Badge>
              </div>
              <p className="text-sm text-cream/55">{order.tableId} - Batch {order.batchNumber ?? 1} - {order.customerName}</p>
              <p className="text-xs text-cream/40">{Math.max(1, Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000))} min elapsed - ETA {order.estimatedMinutes} min</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={statusClass(order.status)}>{order.status}</Badge>
              <span className="text-xs text-cream/45">{order.paymentStatus}</span>
              <span className="text-right text-[11px] text-gold">
                {order.paymentTiming === "PAY_AT_END" ? "Pay at end" : "Prepay"} - {order.paymentMethod === "CASH_AT_END" ? "Cash" : "UPI"}
              </span>
            </div>
          </div>
          <div className="mt-3 space-y-2 text-sm text-cream/70">
            {order.items.map((entry) => (
              <div key={entry.lineId} className="rounded-lg border border-white/10 bg-black/20 p-2">
                <div className="flex items-center justify-between gap-2">
                  <p>{entry.quantity} x {entry.item.name} <span className="text-cream/40">{entry.notes.join(", ")}</span></p>
                  <Badge className={statusClass(entry.status)}>{entry.status}</Badge>
                </div>
                {kitchen && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {(["Pending", "Preparing", "Ready", "Served", "Cancelled"] as ItemStatus[]).map((status) => (
                      <button key={status} onClick={() => onItemStatus?.(order.id, entry.lineId, status)} className="rounded-full border border-white/10 px-2 py-1 text-[11px] text-cream/60 hover:border-gold/40 hover:text-gold">
                        {status}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 text-sm font-semibold text-gold">{currency(order.grandTotal)}</div>
          {order.paymentHistory?.length ? (
            <details className="mt-3 rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-cream/55">
              <summary className="cursor-pointer text-gold">Payment history</summary>
              <div className="mt-2 space-y-2">
                {order.paymentHistory.map((event) => (
                  <p key={event.id}>
                    <span className="text-cream">{event.status}</span> - {currency(event.amount)} - {event.remarks}
                  </p>
                ))}
              </div>
            </details>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {kitchen && (
              <>
                {(order.kitchenColumn === "New Orders" || order.status === "Payment Verifying" || order.status === "Order Accepted") && (
                  <Button size="sm" onClick={() => onStatus?.(order.id, "Preparing")}><Check size={14} /> Start Preparing</Button>
                )}
                {order.status === "Preparing" && (
                  <Button size="sm" onClick={() => onStatus?.(order.id, "Ready")}><Check size={14} /> Mark Completed</Button>
                )}
                {order.status === "Ready" && (
                  <Button size="sm" variant="outline" onClick={() => onStatus?.(order.id, "Served")}><Check size={14} /> Mark Served</Button>
                )}
                <Button size="sm" variant="outline" onClick={() => onTimer?.(order.id, Math.max(0, order.estimatedMinutes + 5))}><Clock size={14} /> +5 min</Button>
                <Button size="sm" variant="outline" onClick={() => onTimer?.(order.id, Math.max(0, order.estimatedMinutes - 5))}><Clock size={14} /> -5 min</Button>
              </>
            )}
            {cashier && (
              <>
                <Button size="sm" onClick={() => onPayment?.(order.id, "Verified")}><CreditCard size={14} /> Accept Payment</Button>
                <Button size="sm" variant="danger" onClick={() => onPayment?.(order.id, "Rejected")}><X size={14} /> Reject</Button>
                <Button size="sm" variant="outline" onClick={() => onPayment?.(order.id, "Verifying")}>Reverify</Button>
                <Button size="sm" variant="outline" onClick={() => onPayment?.(order.id, "Refunded")}>Refund</Button>
                <Button size="sm" variant="outline" onClick={() => onStatus?.(order.id, "Served")}><ReceiptText size={14} /> Mark served</Button>
                <Button size="sm" variant="outline" onClick={() => printBill(order)}>Print Bill</Button>
                <Button size="sm" variant="outline" onClick={() => downloadBill(order)}>PDF</Button>
              </>
            )}
            {admin && (
              <>
                <select
                  className="h-9 rounded-full border border-white/10 bg-black/50 px-3 text-xs text-cream"
                  value={order.status}
                  onChange={(event) => onStatus?.(order.id, event.target.value as OrderStatus)}
                >
                  {orderStatuses.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                </select>
                <Button size="sm" variant="outline" onClick={() => onStatus?.(order.id, nextKitchenStatus(order.status))}><Utensils size={14} /> Change status</Button>
                <Button size="sm" variant="outline" onClick={() => onTimer?.(order.id, order.estimatedMinutes + 5)}>+5 min</Button>
                <Button size="sm" variant="outline" onClick={() => printBill(order)}>Print Bill</Button>
                <Button size="sm" variant="outline" onClick={() => downloadBill(order)}>Download PDF</Button>
                <Button size="sm" variant="danger" onClick={() => onStatus?.(order.id, "Cancelled")}>Cancel</Button>
              </>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <Card className="p-5"><p className="text-sm text-cream/50">{label}</p><p className="mt-2 font-serif text-3xl text-gold">{value}</p></Card>;
}

function Chart({ type, data = revenueData }: { type: "area" | "bar"; data?: typeof revenueData }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="mt-4 h-72 rounded-lg bg-white/5" />;
  }

  return (
    <div className="mt-4 h-72">
      <ResponsiveContainer width="100%" height="100%">
        {type === "area" ? (
          <AreaChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="hour" stroke="#F5F5DC88" />
            <YAxis stroke="#F5F5DC88" />
            <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(212,175,55,.35)" }} />
            <Area dataKey="revenue" stroke="#D4AF37" fill="#D4AF3733" />
          </AreaChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="hour" stroke="#F5F5DC88" />
            <YAxis stroke="#F5F5DC88" />
            <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(212,175,55,.35)" }} />
            <Bar dataKey="orders" fill="#D4AF37" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

function PieAnalytics() {
  const [mounted, setMounted] = useState(false);
  const data = [
    { name: "Main Course", value: 42 },
    { name: "Starters", value: 28 },
    { name: "Desserts", value: 18 },
    { name: "Drinks", value: 12 },
  ];

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="mt-4 h-72 rounded-lg bg-white/5" />;

  return (
    <div className="mt-4 h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={92} label>
            {data.map((_, index) => <Cell key={index} fill={["#D4AF37", "#60A5FA", "#34D399", "#F97316"][index]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(212,175,55,.35)" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function Heatmap() {
  const cells = ["11a", "12p", "1p", "2p", "6p", "7p", "8p", "9p", "10p"];
  return (
    <div className="mt-4 grid grid-cols-3 gap-3">
      {cells.map((cell, index) => (
        <div key={cell} className="rounded-xl border border-white/10 p-4 text-center" style={{ background: `rgba(212,175,55,${0.08 + index * 0.045})` }}>
          <span className="text-sm text-cream/70">{cell}</span>
          <strong className="block text-2xl text-gold">{12 + index * 3}</strong>
        </div>
      ))}
    </div>
  );
}
