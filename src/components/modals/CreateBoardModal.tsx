"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase";
import { BOARD_COLORS, cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import type { Board, Workspace } from "@/types/database";

interface CreateBoardModalProps {
  workspace: Workspace;
  userId: string;
  onClose: () => void;
  onCreated: (board: Board) => void;
}

const VISIBILITY_OPTIONS = [
  { value: "workspace", label: "Workspace", desc: "All members can see" },
  { value: "client", label: "Client", desc: "Clients can view" },
  { value: "private", label: "Private", desc: "Only you" },
];

export function CreateBoardModal({ workspace, userId, onClose, onCreated }: CreateBoardModalProps) {
  const supabase = createClient();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(BOARD_COLORS[0]);
  const [visibility, setVisibility] = useState("workspace");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const { data: board, error } = await supabase
        .from("boards")
        .insert({
          workspace_id: workspace.id,
          title: title.trim(),
          description: description.trim() || null,
          cover_color: color,
          visibility: visibility as any,
          created_by: userId,
        })
        .select()
        .single();
      if (error) throw error;

      // Create default lists
      await supabase.from("lists").insert([
        { board_id: board.id, title: "To Do", position: 0 },
        { board_id: board.id, title: "In Progress", position: 1 },
        { board_id: board.id, title: "Review", position: 2 },
        { board_id: board.id, title: "Done", position: 3 },
      ]);

      onCreated(board);
      toast({ title: "Board created", description: `"${board.title}" is ready.` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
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
            <h2 className="text-base font-semibold text-gray-900">Create board</h2>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Preview */}
          <div className="rounded-xl overflow-hidden mb-5 border border-gray-100" style={{ backgroundColor: `${color}18` }}>
            <div className="h-2" style={{ backgroundColor: color }} />
            <div className="px-4 py-3">
              <p className="text-sm font-semibold text-gray-800">{title || "Board name"}</p>
              {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label className="text-xs font-medium text-gray-600">Board name</Label>
              <Input autoFocus placeholder="e.g. Website Redesign" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1" />
            </div>
            <div>
              <Label className="text-xs font-medium text-gray-600">Description <span className="text-gray-400">(optional)</span></Label>
              <Input placeholder="What's this board for?" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1" />
            </div>

            {/* Color picker */}
            <div>
              <Label className="text-xs font-medium text-gray-600">Color</Label>
              <div className="flex gap-2 mt-1.5">
                {BOARD_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn("w-6 h-6 rounded-full transition-all", color === c ? "ring-2 ring-offset-1 ring-gray-400 scale-110" : "hover:scale-105")}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Visibility */}
            <div>
              <Label className="text-xs font-medium text-gray-600">Visibility</Label>
              <div className="flex gap-2 mt-1.5">
                {VISIBILITY_OPTIONS.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    onClick={() => setVisibility(v.value)}
                    className={cn("flex-1 text-left p-2 rounded-lg border text-xs transition-all",
                      visibility === v.value ? "border-brand-400 bg-brand-50 text-brand-700" : "border-gray-200 hover:border-gray-300 text-gray-600"
                    )}
                  >
                    <p className="font-medium">{v.label}</p>
                    <p className="text-[10px] opacity-70 mt-0.5">{v.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
              <Button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-700 text-white" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Create board
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
