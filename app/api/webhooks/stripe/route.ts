import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { planFromPriceId } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Plan } from "@/lib/supabase/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Missing STRIPE_WEBHOOK_SECRET" }, { status: 500 });
  }

  const stripe = getStripe();
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  if (
    event.type === "checkout.session.completed" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.created"
  ) {
    const object = event.data.object as {
      customer?: string;
      client_reference_id?: string | null;
      subscription?: string | { id: string };
    };
    const customerId = typeof object.customer === "string" ? object.customer : null;
    const subscriptionId =
      typeof object.subscription === "string"
        ? object.subscription
        : object.subscription?.id;

    if (subscriptionId) {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const priceId = subscription.items.data[0]?.price.id;
      const plan = planFromPriceId(priceId) ?? "pro";
      const status = subscription.status;
      const nextPlan: Plan = status === "active" || status === "trialing" ? plan : "free";

      if (customerId) {
        await admin
          .from("users")
          .update({
            plan: nextPlan,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
          })
          .eq("stripe_customer_id", customerId);
      }

      if (object.client_reference_id) {
        await admin
          .from("users")
          .update({
            plan: nextPlan,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
          })
          .eq("id", object.client_reference_id);
      }
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as { customer?: string; id: string };
    const customerId = typeof subscription.customer === "string" ? subscription.customer : null;
    if (customerId) {
      await admin
        .from("users")
        .update({ plan: "free", stripe_subscription_id: null })
        .eq("stripe_customer_id", customerId);
    }
  }

  return NextResponse.json({ received: true });
}
