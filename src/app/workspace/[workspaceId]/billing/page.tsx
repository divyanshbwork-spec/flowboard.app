"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, CreditCard, Zap, ArrowLeft, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase";
import { PLANS } from "@/lib/stripe";
import { useToast } from "@/components/ui/use-toast";
import type { Workspace } from "@/types/database";

export default function BillingPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const router = useRouter();
  const supabase = createClient();
  const { toast } = useToast();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    loadWorkspace();
  }, [workspaceId]);

  async function loadWorkspace() {
    const { data } = await supabase.from("workspaces").select("*").eq("id", workspaceId).single();
    setWorkspace(data);
    setLoading(false);
  }

  const handleUpgrade = async () => {
    setCheckoutLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });
      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch {
      toast({ title: "Error", description: "Could not start checkout", variant: "destructive" });
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });
      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch {
      toast({ title: "Error", description: "Could not open billing portal", variant: "destructive" });
    } finally {
      setPortalLoading(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-5 h-5 animate-spin text-brand-500" /></div>;

  const isPro = workspace?.plan === "pro";

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => router.push("/dashboard")} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Billing & Plan</h1>
          <p className="text-gray-500 mt-1">Manage your subscription for <strong>{workspace?.name}</strong></p>
        </div>

        {/* Current plan badge */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPro ? "bg-brand-100" : "bg-gray-100"}`}>
              <Zap className={`w-5 h-5 ${isPro ? "text-brand-600" : "text-gray-400"}`} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                {isPro ? "Pro Plan" : "Free Plan"}
              </p>
              <p className="text-xs text-gray-500">{isPro ? "$19/month · Billed monthly" : "Free forever"}</p>
            </div>
          </div>
          {isPro && (
            <Button variant="outline" size="sm" onClick={handlePortal} disabled={portalLoading}>
              {portalLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ExternalLink className="w-4 h-4 mr-2" />}
              Manage subscription
            </Button>
          )}
        </div>

        {/* Plan comparison */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Free */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-white rounded-xl border p-6 shadow-sm ${!isPro ? "border-brand-300 ring-1 ring-brand-200" : "border-gray-100"}`}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-gray-900">Free</h3>
              {!isPro && <span className="text-xs bg-brand-50 text-brand-600 font-medium px-2 py-0.5 rounded-full">Current plan</span>}
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">$0<span className="text-sm font-normal text-gray-400">/mo</span></p>
            <ul className="space-y-2 mt-4 mb-6">
              {PLANS.free.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            {isPro && (
              <Button variant="outline" className="w-full text-sm" onClick={handlePortal} disabled={portalLoading}>
                Downgrade to Free
              </Button>
            )}
          </motion.div>

          {/* Pro */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className={`bg-white rounded-xl border p-6 shadow-sm ${isPro ? "border-brand-300 ring-1 ring-brand-200" : "border-gray-100"}`}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-gray-900">Pro</h3>
              {isPro && <span className="text-xs bg-brand-50 text-brand-600 font-medium px-2 py-0.5 rounded-full">Current plan</span>}
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">$19<span className="text-sm font-normal text-gray-400">/mo</span></p>
            <ul className="space-y-2 mt-4 mb-6">
              {PLANS.pro.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-brand-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            {!isPro && (
              <Button className="w-full bg-brand-600 hover:bg-brand-700 text-white" onClick={handleUpgrade} disabled={checkoutLoading}>
                {checkoutLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
                Upgrade to Pro
              </Button>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
