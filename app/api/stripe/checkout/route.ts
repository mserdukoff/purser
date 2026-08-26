import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { checkoutIntegrationId, getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { appUrl } from "@/lib/supabase/env";

export async function POST(request: Request) {
  const user = await requireUser();
  const form = await request.formData();
  const plan = String(form.get("plan") ?? "pro");
  const priceId =
    plan === "team" ? process.env.STRIPE_TEAM_PRICE_ID : process.env.STRIPE_PRO_PRICE_ID;

  if (!priceId) {
    return NextResponse.json({ error: "Stripe prices are not configured" }, { status: 500 });
  }

  const stripe = getStripe();
  const admin = createAdminClient();
  let customerId = user.stripe_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? undefined,
      metadata: { user_id: user.id, github_login: user.github_login },
    });
    customerId = customer.id;
    await admin.from("users").update({ stripe_customer_id: customerId }).eq("id", user.id);
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl()}/dashboard/billing?checkout=success`,
    cancel_url: `${appUrl()}/pricing`,
    integration_identifier: checkoutIntegrationId(),
    client_reference_id: user.id,
  });

  if (!session.url) {
    return NextResponse.json({ error: "Could not start checkout" }, { status: 500 });
  }

  return NextResponse.redirect(session.url, { status: 303 });
}
