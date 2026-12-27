import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      creation_id?: string | number;
      user_id?: string;
      buyer_email?: string;
      amount?: number;
      type?: string;
      access_token?: string;
    };

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment details" },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured" },
        { status: 500 }
      );
    }

    const expectedSignature = createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(razorpay_signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const verified =
      signatureBuffer.length === expectedBuffer.length &&
      timingSafeEqual(signatureBuffer, expectedBuffer);

    if (!verified) {
      return NextResponse.json(
        { error: "Payment signature verification failed" },
        { status: 400 }
      );
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!keyId) {
      return NextResponse.json(
        { error: "Razorpay key ID is not configured" },
        { status: 500 }
      );
    }

    const paymentResponse = await fetch(
      `https://api.razorpay.com/v1/payments/${razorpay_payment_id}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString("base64")}`,
        },
        cache: "no-store",
      }
    );

    if (!paymentResponse.ok) {
      return NextResponse.json(
        { error: "Unable to confirm payment with Razorpay" },
        { status: 502 }
      );
    }

    const payment = (await paymentResponse.json()) as {
      order_id?: string;
      status?: string;
      amount?: number;
      currency?: string;
      vpa?: string;
      method?: string;
    };

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured"
    ) {
      return NextResponse.json(
        { error: "Payment is not captured for this order" },
        { status: 400 }
      );
    }

    if (
      Number.isFinite(body.amount) &&
      payment.amount !== Math.round((body.amount as number) * 100)
    ) {
      return NextResponse.json(
        { error: "Payment amount does not match the order" },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Supabase credentials are not configured", verified: true, saved: false },
        { status: 500 }
      );
    }

    if (!body.creation_id || !body.user_id || !body.buyer_email) {
      return NextResponse.json(
        { error: "Missing order metadata", verified: true, saved: false },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await supabase
      .from("orders")
      .upsert(
        [
          {
            user_id: body.user_id,
            creation_id: body.creation_id,
            buyer_email: body.buyer_email,
            amount: body.amount,
            type: body.type || "razorpay_purchase",
            upi_id: payment.method === "upi" ? (payment.vpa || "success@razorpay") : "Razorpay",
            status: "paid",
            razorpay_order_id,
            razorpay_payment_id,
            paid_at: new Date().toISOString(),
          },
        ],
        { onConflict: "razorpay_order_id" }
      );

    if (error) {
      console.error("Failed to save verified Razorpay order:", error);
      return NextResponse.json(
        { error: "Payment verified but the paid order could not be saved", verified: true, saved: false },
        { status: 500 }
      );
    }

    const saved = true;
    return NextResponse.json({ verified: true, saved });
  } catch (error) {
    console.error("Failed to verify Razorpay payment:", error);
    return NextResponse.json(
      { error: "Failed to verify Razorpay payment" },
      { status: 500 }
    );
  }
}
