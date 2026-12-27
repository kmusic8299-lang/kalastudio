import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!secret || !signature) {
      return NextResponse.json({ error: "Missing secret or signature" }, { status: 400 });
    }

    // 1. Verify webhook really came from Razorpay
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    // 2. Payment captured (agar user ne browser band kar diya ho)
    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      await supabase
        .from("orders")
        .update({ status: "paid" }) // Apne column name ke hisaab se check kar lena
        .eq("razorpay_payment_id", payment.id);
    }

    // 3. Refund processed
    if (event.event === "refund.processed") {
      const refund = event.payload.refund.entity;
      await supabase
        .from("orders")
        .update({ status: "refunded" })
        .eq("razorpay_payment_id", refund.payment_id);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}