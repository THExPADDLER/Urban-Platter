import crypto from "crypto";
import { NextResponse } from "next/server";
import { getRazorpayKeySecret } from "@/lib/razorpay";

function verifySignature(razorpayOrderId: string, razorpayPaymentId: string, signature: string) {
  const expected = crypto
    .createHmac("sha256", getRazorpayKeySecret())
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  return expected.length === signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export async function POST(request: Request) {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ ok: false, message: "Missing Razorpay verification fields." }, { status: 400 });
    }

    if (!verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return NextResponse.json({ ok: false, message: "Razorpay signature verification failed." }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      orderId,
      paymentStatus: "Verified",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });
  } catch (error) {
    console.error("RAZORPAY VERIFY ERROR:", error);
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Unable to verify Razorpay payment." },
      { status: 500 },
    );
  }
}
