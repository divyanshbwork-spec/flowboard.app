"use client";

import { useState } from "react";
import { ChevronDown, Plus, Check, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Workspace } from "@/types/database";

interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  active: Workspace | null;
  onSelect: (ws: Workspace) => void;
  onCreateNew: () => void;
}

export function WorkspaceSwitcher({ workspaces, active, onSelect, onCreateNew }: WorkspaceSwitcherProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors group"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-md bg-brand-600 flex items-center justify-center flex-shrink-0">
            {active?.logo_url ? (
              <img src={active.logo_url} alt="" className="w-full h-full rounded-md object-cover" />
            ) : (
              <span className="text-xs font-bold text-white">
                {active?.name?.[0]?.toUpperCase() || <Zap className="w-3.5 h-3.5" />}
              </span>
            )}
          </div>
          <div className="min-w-0 text-left">
            <p className="text-xs font-semibold text-gray-900 truncate">{active?.name || "Select workspace"}</p>
            <p className="text-[10px] text-gray-400">{active?.plan === "pro" ? "Pro" : "Free"} plan</p>
          </div>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 overflow-hidden"
          >
            <div className="px-2 pb-1.5 border-b border-gray-100 mb-1.5">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-1">Workspaces</p>
            </div>
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => { onSelect(ws); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 transition-colors"
              >
                <div className="w-6 h-6 rounded-md bg-brand-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-white">{ws.name[0].toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-xs font-medium text-gray-800 truncate">{ws.name}</p>
                </div>
                {active?.id === ws.id && <Check className="w-3.5 h-3.5 text-brand-600 flex-shrink-0" />}
              </button>
            ))}
            <div className="border-t border-gray-100 mt-1.5 pt-1.5">
              <button
                onClick={() => { onCreateNew(); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 transition-colors text-gray-600"
              >
                <div className="w-6 h-6 rounded-md border border-dashed border-gray-300 flex items-center justify-center">
                  <Plus className="w-3.5 h-3.5 text-gray-400" />
                </div>
                <span className="text-xs font-medium">New workspace</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}
    </div>
  );
}
