import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") ?? "";
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";

    const expected = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (
      !secret ||
      !signature ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);

    if (event?.event === "refund.processed") {
      const paymentId = event?.payload?.refund?.entity?.payment_id;

      if (!paymentId) {
        return NextResponse.json({ ok: true });
      }

      const { data: existing } = await supabaseAdmin
        .from("orders")
        .select("status")
        .eq("razorpay_payment_id", paymentId)
        .maybeSingle();

      if (existing?.status === "refunded") {
        return NextResponse.json({ ok: true });
      }

      const { error } = await supabaseAdmin
        .from("orders")
        .update({ status: "refunded" })
        .eq("razorpay_payment_id", paymentId);

      if (error) {
        return NextResponse.json({ error: "Update failed" }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}