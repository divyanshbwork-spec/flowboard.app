import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { stripe, PLANS } from "@/lib/stripe";
import type { Database } from "@/types/database";

export async function POST(req: Request) {
  const supabase = createRouteHandlerClient<Database>({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { workspaceId } = await req.json();

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", workspaceId)
    .eq("owner_id", user.id)
    .single();

  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  let customerId = workspace.stripe_customer_id;

  if (!customerId) {
    const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single();
    const customer = await stripe.customers.create({
      email: user.email!,
      name: profile?.name || undefined,
      metadata: { workspace_id: workspaceId, user_id: user.id },
    });
    customerId = customer.id;
    await supabase.from("workspaces").update({ stripe_customer_id: customerId }).eq("id", workspaceId);
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: PLANS.pro.priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/workspace/${workspaceId}/billing?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/workspace/${workspaceId}/billing`,
    metadata: { workspace_id: workspaceId },
    subscription_data: { metadata: { workspace_id: workspaceId } },
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url });
}
