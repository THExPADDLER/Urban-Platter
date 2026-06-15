import { NextResponse } from "next/server";
import { getRazorpayKeyId, razorpayFetch } from "@/lib/razorpay";

type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
  status?: string;
};

export async function POST(request: Request) {
  try {
    const { orderId, amount, customerName, tableId } = await request.json();

    if (!orderId || !amount) {
      return NextResponse.json({ ok: false, message: "orderId and amount are required." }, { status: 400 });
    }

    const amountInPaise = Math.max(100, Math.round(Number(amount) * 100));
    const razorpayOrder = await razorpayFetch<RazorpayOrder>("/orders", {
      method: "POST",
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: String(orderId).slice(0, 40),
        notes: {
          appOrderId: orderId,
          customerName: customerName || "Guest Customer",
          tableId: tableId || "",
          brand: "Urban Platter",
        },
      }),
    });

    return NextResponse.json({
      ok: true,
      keyId: getRazorpayKeyId(),
      orderId,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (error) {
    console.error("RAZORPAY CREATE ORDER ERROR:", error);
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Unable to create Razorpay order." },
      { status: 500 },
    );
  }
}
