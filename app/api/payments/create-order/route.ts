import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

const orderSchema = z.object({
  payment_id: z.string().uuid(),
  provider: z.enum(["razorpay", "stripe"]),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionContext();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment request" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: payment } = await admin
      .from("payments")
      .select("*")
      .eq("id", parsed.data.payment_id)
      .single();

    if (!payment) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    if (parsed.data.provider === "razorpay") {
      const keyId = process.env.RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keyId || !keySecret) {
        return NextResponse.json(
          {
            configured: false,
            message:
              "Razorpay merchant credentials are not configured yet. Please contact admissions for manual payment verification.",
          },
          { status: 503 }
        );
      }

      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Math.round(Number(payment.amount) * 100),
          currency: payment.currency || "INR",
          receipt: payment.invoice_number,
          notes: { payment_id: payment.id },
        }),
      });

      const order = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: order?.error?.description || "Razorpay order creation failed" },
          { status: 502 }
        );
      }

      await admin
        .from("payments")
        .update({ provider: "razorpay", provider_order_id: order.id })
        .eq("id", payment.id);

      return NextResponse.json({
        configured: true,
        provider: "razorpay",
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
      });
    }

    // Stripe Checkout Session
    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecret) {
      return NextResponse.json(
        {
          configured: false,
          message:
            "Stripe merchant credentials are not configured yet. Please contact admissions for manual payment verification.",
        },
        { status: 503 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const params = new URLSearchParams({
      mode: "payment",
      success_url: `${appUrl}/student?payment=success&invoice=${payment.invoice_number}`,
      cancel_url: `${appUrl}/student?payment=cancelled`,
      "line_items[0][price_data][currency]": (payment.currency || "usd").toLowerCase(),
      "line_items[0][price_data][product_data][name]": `Saad Quran Academy Tuition (${payment.invoice_number})`,
      "line_items[0][price_data][unit_amount]": String(Math.round(Number(payment.amount) * 100)),
      "line_items[0][quantity]": "1",
      "metadata[payment_id]": payment.id,
    });

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeSecret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const stripeSession = await stripeRes.json();
    if (!stripeRes.ok) {
      return NextResponse.json(
        { error: stripeSession?.error?.message || "Stripe session creation failed" },
        { status: 502 }
      );
    }

    await admin
      .from("payments")
      .update({ provider: "stripe", provider_order_id: stripeSession.id })
      .eq("id", payment.id);

    return NextResponse.json({
      configured: true,
      provider: "stripe",
      checkout_url: stripeSession.url,
    });
  } catch (err) {
    console.error("Create payment order error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
