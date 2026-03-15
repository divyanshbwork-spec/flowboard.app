import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useAppStore } from "@/lib/store";
import type { WorkspaceWithMembers } from "@/types/database";

export function useWorkspace(workspaceId: string) {
  const supabase = createClient();
  const { user } = useAppStore();
  const [workspace, setWorkspace] = useState<WorkspaceWithMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId) return;
    fetchWorkspace();
  }, [workspaceId, user?.id]);

  async function fetchWorkspace() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("workspaces")
        .select("*, workspace_members(*, user:users(*))")
        .eq("id", workspaceId)
        .single();

      if (error) throw error;
      setWorkspace(data as WorkspaceWithMembers);

      if (user) {
        const member = (data as any).workspace_members?.find(
          (m: any) => m.user_id === user.id
        );
        setUserRole(member?.role || "");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isOwner = userRole === "owner";
  const isAdmin = ["owner", "admin"].includes(userRole);
  const isMember = ["owner", "admin", "member"].includes(userRole);
  const isClient = userRole === "client";

  return { workspace, loading, error, userRole, isOwner, isAdmin, isMember, isClient, refetch: fetchWorkspace };
}
