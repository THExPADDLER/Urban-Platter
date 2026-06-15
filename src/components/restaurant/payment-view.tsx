"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CheckCircle2, Clock, CreditCard, QrCode, Upload } from "lucide-react";
import { CustomerPaymentMethod, PaymentTiming } from "@/lib/types";
import { useRestaurantStore, selectCartTotals, selectCartWithMandatoryWater } from "@/store/restaurant-store";
import { cn, currency } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const paymentSchema = z.object({
  customerName: z.string().min(2, "Enter a name for receipt"),
  transactionId: z.string().optional(),
});

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
};

const choices: Array<{
  timing: PaymentTiming;
  method: CustomerPaymentMethod;
  title: string;
  description: string;
}> = [
  {
    timing: "PREPAY",
    method: "RAZORPAY_NOW",
    title: "Prepay online with Razorpay",
    description: "Pay securely by UPI, card, wallet or netbanking. Verifies instantly.",
  },
  {
    timing: "PREPAY",
    method: "UPI_NOW",
    title: "Prepay manually by UPI QR",
    description: "Scan QR now. Cashier verifies the transaction ID.",
  },
  {
    timing: "PAY_AT_END",
    method: "CASH_AT_END",
    title: "Pay cash at the end",
    description: "Send order to kitchen now. Cashier collects cash before closing table.",
  },
  {
    timing: "PAY_AT_END",
    method: "UPI_AT_END",
    title: "Pay UPI at the end",
    description: "Enjoy first, then pay final table bill by UPI QR.",
  },
];

function loadRazorpayCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentView() {
  const router = useRouter();
  const placeOrder = useRestaurantStore((state) => state.placeOrder);
  const storedCart = useRestaurantStore((state) => state.cart);
  const cart = selectCartWithMandatoryWater(storedCart);
  const totals = selectCartTotals(cart);
  const [screenshotName, setScreenshotName] = useState("");
  const [success, setSuccess] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentTiming, setPaymentTiming] = useState<PaymentTiming>("PREPAY");
  const [paymentMethod, setPaymentMethod] = useState<CustomerPaymentMethod>("RAZORPAY_NOW");
  const form = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { customerName: "Guest Customer", transactionId: "" },
  });

  const isPrepay = paymentTiming === "PREPAY";
  const isRazorpay = paymentMethod === "RAZORPAY_NOW";
  const isManualUpi = paymentMethod === "UPI_NOW";

  function selectChoice(timing: PaymentTiming, method: CustomerPaymentMethod) {
    setPaymentTiming(timing);
    setPaymentMethod(method);
    setPaymentError("");
    if (method !== "UPI_NOW") {
      form.clearErrors("transactionId");
    }
  }

  async function submitRazorpay(customerName: string) {
    setPaymentError("");
    setPaying(true);
    const localOrderId = `UP-${Date.now()}`;

    try {
      const createResponse = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: localOrderId,
          amount: totals.grandTotal,
          customerName,
          tableId: "Urban Platter Table",
        }),
      });
      const createData = await createResponse.json();
      if (!createResponse.ok || !createData?.razorpayOrderId || !createData?.keyId) {
        throw new Error(createData?.message || "Unable to create Razorpay order.");
      }

      const loaded = await loadRazorpayCheckout();
      if (!loaded || !window.Razorpay) throw new Error("Unable to load Razorpay checkout.");

      await new Promise<void>((resolve, reject) => {
        const checkout = new window.Razorpay!({
          key: createData.keyId,
          amount: createData.amount,
          currency: createData.currency || "INR",
          name: "Urban Platter",
          description: "Restaurant table order",
          order_id: createData.razorpayOrderId,
          prefill: { name: customerName },
          theme: { color: "#D4AF37" },
          handler: async (response) => {
            const verifyResponse = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: localOrderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData?.ok) {
              reject(new Error(verifyData?.message || "Unable to verify Razorpay payment."));
              return;
            }
            placeOrder({
              customerName,
              paymentTiming: "PREPAY",
              paymentMethod: "RAZORPAY_NOW",
              transactionId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            resolve();
          },
          modal: {
            ondismiss: () => reject(new Error("Razorpay checkout closed.")),
          },
        });
        checkout.open();
      });

      setSuccess(true);
      window.setTimeout(() => router.push("/track-order"), 1200);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : "Razorpay payment failed.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <AppShell mode="customer">
      <section className="relative mx-auto grid max-w-5xl gap-6 overflow-hidden px-4 py-10 lg:grid-cols-[380px_1fr]">
        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-black/30 backdrop-blur-sm">
              <motion.div initial={{ scale: 0.7, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} className="rounded-[28px] border border-gold/30 bg-black/90 p-8 text-center shadow-2xl shadow-gold/20">
                <CheckCircle2 className="mx-auto text-gold" size={56} />
                <h2 className="mt-4 font-serif text-4xl">{isPrepay ? "Payment submitted" : "Order sent"}</h2>
                <p className="mt-2 text-cream/60">{isPrepay ? "Your payment is recorded for this table order." : "You can pay when you request the final bill."}</p>
              </motion.div>
              {Array.from({ length: 20 }).map((_, index) => (
                <motion.span
                  key={index}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                  animate={{ x: Math.cos(index) * 260, y: Math.sin(index * 1.7) * 220, opacity: 0, scale: 1 }}
                  transition={{ duration: 1.1 }}
                  className="absolute h-2 w-2 rounded-full bg-gold"
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="p-6 text-center">
          {isPrepay && isRazorpay ? (
            <>
              <motion.div animate={{ boxShadow: ["0 0 0 rgba(212,175,55,0)", "0 0 42px rgba(212,175,55,.28)", "0 0 0 rgba(212,175,55,0)"] }} transition={{ duration: 2.6, repeat: Infinity }} className="mx-auto grid h-64 w-64 place-items-center rounded-[24px] border border-gold/35 bg-gold/10 p-5 text-gold">
                <CreditCard size={150} />
              </motion.div>
              <h1 className="mt-5 font-serif text-3xl">Razorpay Checkout</h1>
              <p className="mt-2 text-sm text-cream/60">Pay securely online by UPI, card, wallet or netbanking.</p>
              <p className="mt-4 rounded-full bg-gold/10 px-3 py-2 text-sm text-gold">Amount {currency(totals.grandTotal)}</p>
            </>
          ) : isPrepay ? (
            <>
              <motion.div animate={{ boxShadow: ["0 0 0 rgba(212,175,55,0)", "0 0 42px rgba(212,175,55,.28)", "0 0 0 rgba(212,175,55,0)"] }} transition={{ duration: 2.6, repeat: Infinity }} className="mx-auto grid h-64 w-64 place-items-center rounded-[24px] border border-gold/35 bg-cream p-5 text-black">
                <QrCode size={180} />
              </motion.div>
              <h1 className="mt-5 font-serif text-3xl">Manual UPI QR</h1>
              <p className="mt-2 text-sm text-cream/60">Scan, pay, submit transaction ID. Cashier verifies manually.</p>
              <p className="mt-4 rounded-full bg-gold/10 px-3 py-2 text-sm text-gold">urbanplatter@upi</p>
            </>
          ) : (
            <>
              <div className="mx-auto grid h-64 w-64 place-items-center rounded-[24px] border border-gold/35 bg-gold/10 text-gold">
                {paymentMethod === "CASH_AT_END" ? <Banknote size={120} /> : <Clock size={120} />}
              </div>
              <h1 className="mt-5 font-serif text-3xl">Pay at the end</h1>
              <p className="mt-2 text-sm text-cream/60">Your food goes to the kitchen now. Cashier closes the table bill later by {paymentMethod === "CASH_AT_END" ? "cash" : "UPI"}.</p>
            </>
          )}
        </Card>

        <Card className="p-6">
          <form
            className="space-y-5"
            onSubmit={form.handleSubmit((values) => {
              if (isManualUpi && !values.transactionId?.trim()) {
                form.setError("transactionId", { message: "Transaction ID is required for manual UPI" });
                return;
              }
              if (isPrepay && isRazorpay) {
                submitRazorpay(values.customerName);
                return;
              }
              placeOrder({ ...values, screenshotUrl: screenshotName, paymentTiming, paymentMethod });
              setSuccess(true);
              window.setTimeout(() => router.push("/track-order"), 1200);
            })}
          >
            <div>
              <label htmlFor="customerName" className="mb-2 block text-sm text-cream/70">Customer name</label>
              <Input id="customerName" {...form.register("customerName")} />
              <p className="mt-1 text-xs text-red-300">{form.formState.errors.customerName?.message}</p>
            </div>

            <div>
              <p className="mb-3 text-sm text-cream/70">Choose payment option</p>
              <div className="grid gap-3">
                {choices.map((choice) => {
                  const active = paymentTiming === choice.timing && paymentMethod === choice.method;
                  return (
                    <button
                      key={choice.method}
                      type="button"
                      onClick={() => selectChoice(choice.timing, choice.method)}
                      className={cn("rounded-2xl border p-4 text-left transition", active ? "border-gold bg-gold/15 shadow-lg shadow-gold/10" : "border-white/10 bg-white/5 hover:border-gold/35")}
                    >
                      <span className="block font-semibold text-cream">{choice.title}</span>
                      <span className="mt-1 block text-sm text-cream/55">{choice.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {isManualUpi && (
              <>
                <div>
                  <label htmlFor="transactionId" className="mb-2 block text-sm text-cream/70">Transaction ID</label>
                  <Input id="transactionId" placeholder="Example: UPI34982XYZ" {...form.register("transactionId")} />
                  <p className="mt-1 text-xs text-red-300">{form.formState.errors.transactionId?.message}</p>
                </div>
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-gold/35 bg-gold/5 p-4 text-sm text-cream/70">
                  <span className="flex items-center gap-2"><Upload size={16} /> {screenshotName || "Upload screenshot (optional)"}</span>
                  <input type="file" className="hidden" onChange={(event) => setScreenshotName(event.target.files?.[0]?.name ?? "")} />
                </label>
              </>
            )}

            {paymentError && <p className="rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{paymentError}</p>}

            <Button className="w-full" size="lg" disabled={paying}>
              {paying ? "Opening secure checkout..." : isPrepay && isRazorpay ? "Pay securely with Razorpay" : isPrepay ? "I have paid" : "Send order and pay later"}
            </Button>
          </form>
        </Card>
      </section>
    </AppShell>
  );
}
