"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Zap, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase";

export default function InvitePage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const supabase = createClient();
  const [status, setStatus] = useState<"loading" | "success" | "error" | "auth_required">("loading");
  const [workspaceName, setWorkspaceName] = useState("");

  useEffect(() => {
    processInvite();
  }, [token]);

  async function processInvite() {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { data: invite } = await supabase
        .from("workspace_members")
        .select("*, workspace:workspaces(name)")
        .eq("invite_token", token)
        .single();

      if (!invite) { setStatus("error"); return; }

      const ws = invite.workspace as any;
      setWorkspaceName(ws?.name || "the workspace");

      if (!user) {
        // Store token in session storage and redirect to login
        sessionStorage.setItem("pending_invite", token);
        setStatus("auth_required");
        return;
      }

      // Accept the invite
      await supabase.from("workspace_members").update({
        user_id: user.id,
        invite_accepted: true,
        invite_token: null,
      }).eq("invite_token", token);

      setStatus("success");
      setTimeout(() => router.push("/dashboard"), 2000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-sm">
        <div className="w-12 h-12 bg-brand-600 rounded-xl flex items-center justify-center mx-auto mb-6">
          <Zap className="w-6 h-6 text-white" strokeWidth={2.5} />
        </div>

        {status === "loading" && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
            <p className="text-gray-500">Processing your invitation...</p>
          </div>
        )}

        {status === "success" && (
          <>
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">You're in!</h1>
            <p className="text-gray-500 text-sm">You've joined <strong>{workspaceName}</strong>. Redirecting to dashboard...</p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-6 h-6 text-red-500" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Invalid invite</h1>
            <p className="text-gray-500 text-sm mb-6">This invitation link is invalid or has already been used.</p>
            <Button onClick={() => router.push("/login")} className="bg-brand-600 hover:bg-brand-700 text-white">Go to login</Button>
          </>
        )}

        {status === "auth_required" && (
          <>
            <h1 className="text-xl font-bold text-gray-900 mb-2">You're invited to {workspaceName}</h1>
            <p className="text-gray-500 text-sm mb-6">Sign in or create an account to accept this invitation.</p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => router.push(`/login?invite=${token}`)} className="bg-brand-600 hover:bg-brand-700 text-white">Sign in to accept</Button>
              <Button variant="outline" onClick={() => router.push(`/signup?invite=${token}`)}>Create account</Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
