"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Save, Trash2, Loader2, Settings, Users, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase";
import { useToast } from "@/components/ui/use-toast";
import { InviteMemberModal } from "@/components/modals/InviteMemberModal";
import type { Workspace, WorkspaceMember, User } from "@/types/database";

type MemberWithUser = WorkspaceMember & { user: User };

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  client: "Client",
};

const ROLE_COLORS: Record<string, string> = {
  owner: "bg-yellow-50 text-yellow-700",
  admin: "bg-brand-50 text-brand-700",
  member: "bg-gray-100 text-gray-600",
  client: "bg-purple-50 text-purple-700",
};

export default function WorkspaceSettingsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const router = useRouter();
  const supabase = createClient();
  const { toast } = useToast();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<MemberWithUser[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState("");
  const [userRole, setUserRole] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "members">("general");

  useEffect(() => {
    loadData();
  }, [workspaceId]);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setCurrentUserId(user.id);

    const { data: ws } = await supabase.from("workspaces").select("*").eq("id", workspaceId).single();
    if (!ws) { router.push("/dashboard"); return; }
    setWorkspace(ws);
    setName(ws.name);
    setDescription(ws.description || "");

    const { data: memberData } = await supabase
      .from("workspace_members")
      .select("*, user:users(*)")
      .eq("workspace_id", workspaceId)
      .eq("invite_accepted", true);

    setMembers((memberData || []) as MemberWithUser[]);
    const myRole = memberData?.find((m) => m.user_id === user.id)?.role || "";
    setUserRole(myRole);
    setLoading(false);
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await supabase.from("workspaces").update({ name: name.trim(), description: description.trim() || null }).eq("id", workspaceId);
      setWorkspace((prev) => prev ? { ...prev, name: name.trim(), description: description.trim() || null } : null);
      toast({ title: "Saved", description: "Workspace settings updated." });
    } catch {
      toast({ title: "Error", description: "Failed to save.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    await supabase.from("workspace_members").delete().eq("id", memberId);
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    toast({ title: "Member removed" });
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    await supabase.from("workspace_members").update({ role: newRole as any }).eq("id", memberId);
    setMembers((prev) => prev.map((m) => m.id === memberId ? { ...m, role: newRole as any } : m));
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-5 h-5 animate-spin text-brand-500" /></div>;

  const canEdit = ["owner", "admin"].includes(userRole);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => router.push("/dashboard")} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-0.5 text-sm">{workspace?.name}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
          {[
            { id: "general", label: "General", icon: Settings },
            { id: "members", label: "Members", icon: Users },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "general" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
            <div>
              <Label className="text-sm font-medium text-gray-700">Workspace name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" disabled={!canEdit} />
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this workspace for?" className="mt-1" disabled={!canEdit} />
            </div>
            {canEdit && (
              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-500">Plan: <span className="font-medium capitalize">{workspace?.plan}</span></p>
                </div>
                <Button onClick={handleSave} className="bg-brand-600 hover:bg-brand-700 text-white" disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save changes
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "members" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">{members.length} member{members.length !== 1 ? "s" : ""}</p>
              {canEdit && (
                <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white" onClick={() => setShowInvite(true)}>
                  <Users className="w-4 h-4 mr-1.5" /> Invite member
                </Button>
              )}
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              {members.map((member, i) => (
                <div key={member.id} className={`flex items-center gap-3 px-4 py-3 ${i !== members.length - 1 ? "border-b border-gray-50" : ""}`}>
                  <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-xs font-semibold text-brand-700 flex-shrink-0">
                    {(member.user?.name || member.user?.email || "?")[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{member.user?.name || "Unknown"}</p>
                    <p className="text-xs text-gray-400 truncate">{member.user?.email}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${ROLE_COLORS[member.role]}`}>
                    {member.role === "owner" && <Crown className="w-3 h-3" />}
                    {ROLE_LABELS[member.role]}
                  </span>
                  {canEdit && member.role !== "owner" && member.user_id !== currentUserId && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="p-1.5 text-gray-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {showInvite && (
        <InviteMemberModal workspaceId={workspaceId} onClose={() => { setShowInvite(false); loadData(); }} />
      )}
    </div>
  );
}
