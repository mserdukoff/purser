import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { appUrl } from "@/lib/supabase/env";

export async function POST() {
  const user = await requireUser();
  if (!user.stripe_customer_id) {
    return NextResponse.redirect(`${appUrl()}/dashboard/billing`, { status: 303 });
  }

  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripe_customer_id,
    return_url: `${appUrl()}/dashboard/billing`,
  });

  return NextResponse.redirect(session.url, { status: 303 });
}
