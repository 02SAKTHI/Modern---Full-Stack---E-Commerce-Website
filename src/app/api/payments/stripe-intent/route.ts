import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  try {
    const { amount, currency = "usd" } = await req.json();
    const cents = Math.round(Number(amount) * 100);
    if (!cents || cents < 50) {
      return NextResponse.json({ error: "Invalid payment amount." }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey && stripeKey.startsWith("sk_")) {
      const stripe = new Stripe(stripeKey);
      const intent = await stripe.paymentIntents.create({
        amount: cents,
        currency,
        automatic_payment_methods: { enabled: true },
      });
      return NextResponse.json({
        mode: "live",
        paymentIntentId: intent.id,
        clientSecret: intent.client_secret,
      });
    }

    // Interactive test gateway fallback when Stripe keys are not configured
    return NextResponse.json({
      mode: "sandbox",
      paymentIntentId: `pi_velora_sim_${Date.now()}`,
      clientSecret: `sim_secret_${Date.now()}`,
    });
  } catch (err) {
    console.error("Payment intent error:", err);
    return NextResponse.json({ error: "Could not initialize payment." }, { status: 500 });
  }
}
