import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

export async function GET(
  req: Request,
  { params }: { params: { workspaceId: string } }
) {
  const supabase = createRouteHandlerClient<Database>({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Verify membership
  const { data: member } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", params.workspaceId)
    .eq("user_id", user.id)
    .single();

  if (!member) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data: boards } = await supabase
    .from("boards")
    .select("*")
    .eq("workspace_id", params.workspaceId)
    .order("updated_at", { ascending: false });

  return NextResponse.json({ boards: boards || [] });
}

export async function POST(
  req: Request,
  { params }: { params: { workspaceId: string } }
) {
  const supabase = createRouteHandlerClient<Database>({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: member } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", params.workspaceId)
    .eq("user_id", user.id)
    .single();

  if (!member || member.role === "client") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { title, description, cover_color, visibility } = await req.json();

  const { data: board, error } = await supabase
    .from("boards")
    .insert({
      workspace_id: params.workspaceId,
      title,
      description,
      cover_color,
      visibility,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Create default lists
  await supabase.from("lists").insert([
    { board_id: board.id, title: "To Do", position: 0 },
    { board_id: board.id, title: "In Progress", position: 1 },
    { board_id: board.id, title: "Review", position: 2 },
    { board_id: board.id, title: "Done", position: 3 },
  ]);

  return NextResponse.json({ board });
}
