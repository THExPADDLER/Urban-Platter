"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { StaffRole } from "@/lib/types";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function StaffLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [userId, setUserId] = useState("");
  const [staffPin, setStaffPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const nextPath = useMemo(() => {
    const requested = searchParams.get("next");
    if (!requested || !requested.startsWith("/")) return "/restaurent-control-room/waiter";
    if (requested.startsWith("//")) return "/restaurent-control-room/waiter";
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
      body: JSON.stringify({ userId, pin: staffPin }),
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
            Customer QR sessions only unlock table ordering. Waiter, kitchen and cashier routes require a valid staff ID and PIN before any dashboard is rendered.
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
          <p className="mt-2 text-sm text-cream/55">Use the numeric staff ID and 7 digit PIN created by management. Customer table tokens are not accepted here.</p>

          <form className="mt-6 space-y-5" onSubmit={submit}>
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

            {error ? <p className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p> : null}

            <Button className="w-full" disabled={loading || !userId || staffPin.length !== 7}>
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
  if (role === "WAITER" && fallback === "/restaurent-control-room/waiter") return fallback;
  if (role === "KITCHEN" && fallback === "/restaurent-control-room/kitchen") return fallback;
  if (role === "CASHIER" && fallback === "/restaurent-control-room/cashier") return fallback;
  if (role === "WAITER") return "/restaurent-control-room/waiter";
  if (role === "KITCHEN") return "/restaurent-control-room/kitchen";
  if (role === "CASHIER") return "/restaurent-control-room/cashier";
  return "/restaurent-control-room";
}
