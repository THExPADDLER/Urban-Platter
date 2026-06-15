"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import { StaffRole } from "@/lib/types";
import { staffRoles } from "@/lib/staff-auth";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const roleLabels: Record<StaffRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  WAITER: "Waiter",
  KITCHEN: "Kitchen",
  CASHIER: "Cashier",
};

export function StaffLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<StaffRole>("ADMIN");
  const [userId, setUserId] = useState("");
  const [staffPin, setStaffPin] = useState("");
  const [pin, setPin] = useState("");
  const [mode, setMode] = useState<"credentials" | "pin">("credentials");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const nextPath = useMemo(() => {
    const requested = searchParams.get("next");
    if (!requested || !requested.startsWith("/")) return "/restaurent-control-room/admin";
    if (requested.startsWith("//")) return "/restaurent-control-room/admin";
    return requested;
  }, [searchParams]);

  const reason = searchParams.get("reason");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/staff/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "credentials" ? { userId, pin: staffPin } : { pin, role }),
    });

    const payload = (await response.json().catch(() => null)) as { error?: string; role?: StaffRole } | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to sign in.");
      setLoading(false);
      return;
    }

    router.replace(defaultRouteForRole(payload?.role, nextPath));
    router.refresh();
  }

  return (
    <AppShell mode="landing" compact>
      <section className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_430px]">
        <div>
          <Badge><ShieldCheck size={14} /> Staff protected area</Badge>
          <h1 className="mt-5 max-w-2xl font-serif text-5xl leading-tight text-cream md:text-6xl">Staff login required</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-cream/65">
            Customer QR sessions only unlock table ordering. Waiter, kitchen, cashier, admin and super admin routes require a staff session before any dashboard is rendered.
          </p>
          {reason === "role" ? (
            <p className="mt-5 rounded-lg border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-100">
              This staff role cannot access the page you requested. Sign in with the correct role.
            </p>
          ) : null}
        </div>

        <Card className="p-5">
          <div className="mb-5 grid h-16 w-16 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
            <LockKeyhole size={28} />
          </div>
          <h2 className="font-serif text-3xl">Unlock staff portal</h2>
          <p className="mt-2 text-sm text-cream/55">Use the numeric staff ID and 7 digit PIN created from Admin &gt; Staff. Customer table tokens are not accepted here.</p>

          <form className="mt-6 space-y-5" onSubmit={submit}>
            <div className="grid grid-cols-2 gap-2 rounded-full border border-white/10 bg-black/30 p-1">
              <button type="button" onClick={() => setMode("credentials")} className={cn("rounded-full px-3 py-2 text-sm", mode === "credentials" ? "bg-gold text-black" : "text-cream/60")}>
                Staff ID
              </button>
              <button type="button" onClick={() => setMode("pin")} className={cn("rounded-full px-3 py-2 text-sm", mode === "pin" ? "bg-gold text-black" : "text-cream/60")}>
                Admin PIN
              </button>
            </div>

            {mode === "credentials" ? (
              <>
                <div>
                  <label className="text-xs uppercase tracking-[0.22em] text-cream/45" htmlFor="staff-user-id">Staff User ID</label>
                  <Input
                    id="staff-user-id"
                    className="mt-3"
                    value={userId}
                    onChange={(event) => setUserId(event.target.value.replace(/\D/g, ""))}
                    placeholder="Numeric ID, example 400001"
                    inputMode="numeric"
                    autoComplete="username"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.22em] text-cream/45" htmlFor="staff-login-pin">7 digit PIN</label>
                  <Input
                    id="staff-login-pin"
                    className="mt-3"
                    value={staffPin}
                    onChange={(event) => setStaffPin(event.target.value.replace(/\D/g, "").slice(0, 7))}
                    placeholder="Enter 7 digit PIN"
                    type="password"
                    inputMode="numeric"
                    maxLength={7}
                    autoComplete="current-password"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="rounded-lg border border-gold/20 bg-gold/10 p-3 text-xs text-gold">
                  <KeyRound className="mb-2" size={16} /> Emergency PIN is only for owner/admin bootstrap access.
                </div>
                <div>
              <label className="text-xs uppercase tracking-[0.22em] text-cream/45">Staff role</label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {staffRoles.map((candidate) => (
                  <button
                    key={candidate}
                    type="button"
                    onClick={() => setRole(candidate)}
                    className={cn(
                      "rounded-lg border px-3 py-3 text-left text-sm transition",
                      role === candidate ? "border-gold/70 bg-gold/15 text-gold" : "border-white/10 bg-white/[0.04] text-cream/65 hover:border-white/20",
                    )}
                  >
                    {roleLabels[candidate]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-cream/45" htmlFor="staff-pin">Staff PIN</label>
              <Input
                id="staff-pin"
                className="mt-3"
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                placeholder="Enter staff PIN"
                type="password"
                autoComplete="current-password"
              />
            </div>
              </>
            )}

            {error ? <p className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p> : null}

            <Button className="w-full" disabled={loading || (mode === "credentials" ? !userId || staffPin.length !== 7 : !pin)}>
              {loading ? "Checking..." : "Enter staff dashboard"}
            </Button>
          </form>
        </Card>
      </section>
    </AppShell>
  );
}

function defaultRouteForRole(role: StaffRole | undefined, fallback: string) {
  if (fallback === "/waiter" && role === "WAITER") return "/restaurent-control-room/waiter";
  if (fallback === "/kitchen" && role === "KITCHEN") return "/restaurent-control-room/kitchen";
  if (fallback === "/cashier" && role === "CASHIER") return "/restaurent-control-room/cashier";
  if (fallback !== "/restaurent-control-room/admin" && fallback !== "/admin") return fallback;
  if (role === "SUPER_ADMIN") return "/restaurent-control-room/super-admin";
  if (role === "WAITER") return "/restaurent-control-room/waiter";
  if (role === "KITCHEN") return "/restaurent-control-room/kitchen";
  if (role === "CASHIER") return "/restaurent-control-room/cashier";
  if (role === "ADMIN") return "/restaurent-control-room/admin";
  return fallback;
}
