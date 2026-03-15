"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, UserPlus, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase";
import { generateInviteToken } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

interface InviteMemberModalProps {
  workspaceId: string;
  onClose: () => void;
}

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin", desc: "Full access except billing" },
  { value: "member", label: "Member", desc: "Can edit boards and cards" },
  { value: "client", label: "Client", desc: "View-only with comments" },
];

export function InviteMemberModal({ workspaceId, onClose }: InviteMemberModalProps) {
  const supabase = createClient();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const token = generateInviteToken();

      // Check if user already exists
      const { data: existingUser } = await supabase
        .from("users")
        .select("id")
        .eq("email", email.trim())
        .single();

      if (existingUser) {
        // Check if already a member
        const { data: existingMember } = await supabase
          .from("workspace_members")
          .select("id")
          .eq("workspace_id", workspaceId)
          .eq("user_id", existingUser.id)
          .single();

        if (existingMember) {
          toast({ title: "Already a member", description: "This user is already in the workspace.", variant: "destructive" });
          setLoading(false);
          return;
        }

        await supabase.from("workspace_members").insert({
          workspace_id: workspaceId,
          user_id: existingUser.id,
          role: role as any,
          invited_email: email.trim(),
          invite_token: token,
          invite_accepted: true,
        });

        toast({ title: "Member added", description: `${email} has been added to the workspace.` });
      } else {
        // Store invite for when they sign up
        await supabase.from("workspace_members").insert({
          workspace_id: workspaceId,
          user_id: "00000000-0000-0000-0000-000000000000", // placeholder
          role: role as any,
          invited_email: email.trim(),
          invite_token: token,
          invite_accepted: false,
        });

        const link = `${window.location.origin}/invite/${token}`;
        setInviteLink(link);
        toast({ title: "Invite created", description: "Share the invite link with your team member." });
      }

      setEmail("");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
          className="relative bg-white rounded-2xl shadow-modal w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
                <UserPlus className="w-4 h-4 text-brand-600" />
              </div>
              <h2 className="text-base font-semibold text-gray-900">Invite member</h2>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <Label className="text-xs font-medium text-gray-600">Email address</Label>
              <Input
                autoFocus
                type="email"
                placeholder="teammate@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-600">Role</Label>
              <div className="space-y-2 mt-1.5">
                {ROLE_OPTIONS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all
                      ${role === r.value ? "border-brand-400 bg-brand-50" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    <div>
                      <p className={`text-sm font-medium ${role === r.value ? "text-brand-700" : "text-gray-800"}`}>{r.label}</p>
                      <p className="text-xs text-gray-500">{r.desc}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${role === r.value ? "border-brand-500 bg-brand-500" : "border-gray-300"}`}>
                      {role === r.value && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {inviteLink && (
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                <p className="text-xs font-medium text-gray-600 mb-2">Invite link</p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={inviteLink}
                    className="flex-1 text-xs text-gray-600 bg-white border border-gray-200 rounded-lg px-2 py-1.5 outline-none"
                  />
                  <Button type="button" size="sm" variant="outline" onClick={copyLink} className="flex-shrink-0 h-7 text-xs">
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
              <Button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-700 text-white" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send invite
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
