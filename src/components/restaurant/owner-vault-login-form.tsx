"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function OwnerVaultLoginForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to unlock owner access.");
      setLoading(false);
      return;
    }

    router.replace("/restaurent-control-room/super-admin");
    router.refresh();
  }

  return (
    <AppShell mode="landing" compact>
      <section className="mx-auto grid min-h-[78vh] max-w-5xl items-center px-4 py-10 sm:px-6">
        <Card className="mx-auto w-full max-w-xl p-6 sm:p-8">
          <div className="mb-5 grid h-16 w-16 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
            <LockKeyhole size={28} />
          </div>
          <Badge><ShieldCheck size={14} /> Owner access</Badge>
          <h1 className="mt-5 font-serif text-4xl leading-tight text-cream sm:text-5xl">Urban Platter vault</h1>
          <p className="mt-3 text-sm leading-6 text-cream/55">
            This entrance is separate from staff operations and is not linked from the public restaurant website.
          </p>

          <form className="mt-7 space-y-5" onSubmit={submit}>
            <div>
              <label className="text-xs uppercase tracking-[0.22em] text-cream/45" htmlFor="owner-pin">Owner PIN</label>
              <Input
                id="owner-pin"
                className="mt-3"
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                placeholder="Enter owner PIN"
                type="password"
                autoComplete="current-password"
              />
            </div>
            {error ? <p className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-100">{error}</p> : null}
            <Button className="w-full" disabled={loading || !pin}>
              {loading ? "Unlocking..." : "Enter owner dashboard"}
            </Button>
          </form>
        </Card>
      </section>
    </AppShell>
  );
}
