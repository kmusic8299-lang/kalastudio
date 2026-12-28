"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open(): void;
    };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void | Promise<void>;
  theme?: { color: string };
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

interface BuyButtonProps {
  amount?: number;
  currency?: string;
  name?: string;
  description?: string;
  customerName?: string;
  email?: string;
  contact?: string;
  creationId?: string | number;
  userId?: string | null;
  amountInRupees?: number;
  orderType?: string;
  className?: string;
  children?: React.ReactNode;
  onBeforeOpen?: () => boolean;
  onSuccess?: (payment: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void | Promise<void>;
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true));
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BuyButton({
  amount = 50000,
  currency = "INR",
  name = "K Studio",
  description = "Purchase",
  customerName,
  email,
  contact,
  creationId,
  userId,
  amountInRupees,
  orderType,
  className,
  children,
  onBeforeOpen,
  onSuccess,
}: BuyButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleBuy() {
    if (onBeforeOpen && !onBeforeOpen()) return;
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert("Razorpay checkout could not be loaded.");
        return;
      }

      const orderResponse = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          currency,
          receipt: `receipt_${Date.now()}`,
        }),
      });

      const order = (await orderResponse.json()) as {
        id?: string;
        error?: string;
      };

      if (!orderResponse.ok || !order.id) {
        throw new Error(order.error || "Failed to create Razorpay order");
      }

      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!keyId) {
        throw new Error("Razorpay key ID is not configured");
      }

      const RazorpayCheckout = window.Razorpay;
      if (!RazorpayCheckout) {
        throw new Error("Razorpay checkout is unavailable");
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const sessionUserId = sessionData.session?.user?.id;
      const sessionEmail = sessionData.session?.user?.email;

      if (!accessToken) {
        throw new Error("Please sign in before making a purchase");
      }

      const checkout = new RazorpayCheckout({
        key: keyId,
        amount,
        currency,
        name,
        description,
        order_id: order.id,
        prefill: {
          name: customerName,
          email: email ?? sessionEmail,
          contact,
        },
        theme: { color: "#111827" },
        handler: async (payment) => {
          try {
            const verifyResponse = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                ...payment,
                creation_id: creationId,
                user_id: userId ?? sessionUserId,
                buyer_email: email ?? sessionEmail,
                amount: amountInRupees ?? amount / 100,
                type: orderType,
                access_token: accessToken,
              }),
            });

            const verification = (await verifyResponse.json()) as {
              verified?: boolean;
              error?: string;
              saved?: boolean;
            };

            if (!verifyResponse.ok || !verification.verified) {
              alert(verification.error || "Payment verification failed.");
              return;
            }

            if (!verification.saved) {
              await onSuccess?.(payment);
            }
            alert("Payment successful!");
          } catch (error) {
            console.error("Payment post-processing error:", error);
            alert("Payment was verified, but the order could not be saved.");
          }
        },
      });

      checkout.open();
    } catch (error) {
      console.error("Razorpay checkout error:", error);
      alert(error instanceof Error ? error.message : "Payment failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBuy}
      disabled={loading}
      className={className}
    >
      {loading ? "Processing..." : (children ?? "Buy Now")}
    </button>
  );
}