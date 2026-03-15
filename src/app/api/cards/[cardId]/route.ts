import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

export async function GET(
  req: Request,
  { params }: { params: { cardId: string } }
) {
  const supabase = createRouteHandlerClient<Database>({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: card } = await supabase
    .from("cards")
    .select(`
      *,
      card_members(*, user:users(*)),
      card_checklist_items(*),
      comments(*, user:users(*)),
      attachments(*)
    `)
    .eq("id", params.cardId)
    .single();

  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });
  return NextResponse.json({ card });
}

export async function PATCH(
  req: Request,
  { params }: { params: { cardId: string } }
) {
  const supabase = createRouteHandlerClient<Database>({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const updates = await req.json();

  const { data: card, error } = await supabase
    .from("cards")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", params.cardId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ card });
}

export async function DELETE(
  req: Request,
  { params }: { params: { cardId: string } }
) {
  const supabase = createRouteHandlerClient<Database>({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase.from("cards").delete().eq("id", params.cardId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
