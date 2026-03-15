"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Calendar, Tag, Users, Paperclip, CheckSquare, MessageSquare,
  Trash2, Plus, Check, Edit2, Upload, AlignLeft
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase";
import { LABEL_COLORS, PRIORITY_CONFIG, formatFileSize, cn } from "@/lib/utils";
import type { CardWithMembers, ChecklistItem, Comment } from "@/types/database";

interface TaskModalProps {
  card: CardWithMembers;
  workspaceId: string;
  boardId: string;
  currentUserId: string;
  onClose: () => void;
  onUpdate: (card: CardWithMembers) => void;
  onDelete: (cardId: string) => void;
}

export function TaskModal({ card, workspaceId, boardId, currentUserId, onClose, onUpdate, onDelete }: TaskModalProps) {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(card.title);
  const [editingTitle, setEditingTitle] = useState(false);
  const [description, setDescription] = useState(card.description || "");
  const [editingDesc, setEditingDesc] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [addingChecklist, setAddingChecklist] = useState(false);
  const [uploading, setUploading] = useState(false);

  const saveTitle = async () => {
    if (!title.trim() || title === card.title) { setEditingTitle(false); return; }
    await supabase.from("cards").update({ title: title.trim() }).eq("id", card.id);
    onUpdate({ ...card, title: title.trim() });
    setEditingTitle(false);
  };

  const saveDescription = async () => {
    await supabase.from("cards").update({ description }).eq("id", card.id);
    onUpdate({ ...card, description });
    setEditingDesc(false);
    logActivity("description_updated", { description });
  };

  const setDueDate = async (date: string) => {
    await supabase.from("cards").update({ due_date: date || null }).eq("id", card.id);
    onUpdate({ ...card, due_date: date || null });
  };

  const toggleLabel = async (labelId: string) => {
    const labels = card.labels || [];
    const updated = labels.includes(labelId) ? labels.filter((l) => l !== labelId) : [...labels, labelId];
    await supabase.from("cards").update({ labels: updated }).eq("id", card.id);
    onUpdate({ ...card, labels: updated });
  };

  const setPriority = async (priority: string) => {
    await supabase.from("cards").update({ priority } as any).eq("id", card.id);
    onUpdate({ ...card, priority: priority as any });
  };

  const addChecklistItem = async () => {
    if (!newChecklistItem.trim()) return;
    const position = (card.card_checklist_items || []).length;
    const { data } = await supabase
      .from("card_checklist_items")
      .insert({ card_id: card.id, title: newChecklistItem.trim(), completed: false, position })
      .select()
      .single();
    if (data) {
      onUpdate({ ...card, card_checklist_items: [...(card.card_checklist_items || []), data] });
      setNewChecklistItem("");
      setAddingChecklist(false);
    }
  };

  const toggleChecklistItem = async (item: ChecklistItem) => {
    await supabase.from("card_checklist_items").update({ completed: !item.completed }).eq("id", item.id);
    onUpdate({
      ...card,
      card_checklist_items: card.card_checklist_items.map((i) =>
        i.id === item.id ? { ...i, completed: !i.completed } : i
      ),
    });
  };

  const deleteChecklistItem = async (itemId: string) => {
    await supabase.from("card_checklist_items").delete().eq("id", itemId);
    onUpdate({ ...card, card_checklist_items: card.card_checklist_items.filter((i) => i.id !== itemId) });
  };

  const addComment = async () => {
    if (!newComment.trim()) return;
    const { data } = await supabase
      .from("comments")
      .insert({ card_id: card.id, user_id: currentUserId, content: newComment.trim() })
      .select("*, user:users(*)")
      .single();
    if (data) {
      onUpdate({ ...card, comments: [...(card.comments || []), data as any] });
      setNewComment("");
    }
    logActivity("comment_added", { comment: newComment.trim() });
  };

  const deleteComment = async (commentId: string) => {
    await supabase.from("comments").delete().eq("id", commentId);
    onUpdate({ ...card, comments: (card.comments || []).filter((c) => c.id !== commentId) });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fileName = `${card.id}/${Date.now()}-${file.name}`;
      const { data: upload } = await supabase.storage.from("attachments").upload(fileName, file);
      if (upload) {
        const { data: { publicUrl } } = supabase.storage.from("attachments").getPublicUrl(fileName);
        const { data: attachment } = await supabase
          .from("attachments")
          .insert({ card_id: card.id, user_id: currentUserId, file_name: file.name, file_url: publicUrl, file_size: file.size, file_type: file.type })
          .select()
          .single();
        if (attachment) {
          onUpdate({ ...card, attachments: [...(card.attachments || []), attachment] });
        }
        logActivity("file_uploaded", { file_name: file.name });
      }
    } catch (err) { console.error(err); }
    finally { setUploading(false); }
  };

  const logActivity = async (action: string, metadata: any = {}) => {
    await supabase.from("activity_logs").insert({
      workspace_id: workspaceId,
      board_id: boardId,
      card_id: card.id,
      user_id: currentUserId,
      action,
      metadata,
    });
  };

  const completedItems = (card.card_checklist_items || []).filter((i) => i.completed).length;
  const totalItems = (card.card_checklist_items || []).length;
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
        <div className="min-h-full flex items-start justify-center p-4 pt-12">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="relative bg-white rounded-2xl shadow-modal w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 pb-0">
              <div className="flex-1 mr-4">
                {editingTitle ? (
                  <input
                    autoFocus
                    className="text-lg font-semibold text-gray-900 w-full border-b-2 border-brand-400 outline-none pb-1"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={saveTitle}
                    onKeyDown={(e) => { if (e.key === "Enter") saveTitle(); if (e.key === "Escape") { setTitle(card.title); setEditingTitle(false); } }}
                  />
                ) : (
                  <h2
                    className="text-lg font-semibold text-gray-900 cursor-pointer hover:text-brand-600 transition-colors"
                    onClick={() => setEditingTitle(true)}
                  >
                    {title}
                  </h2>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { if (confirm("Delete this card?")) onDelete(card.id); }}
                  className="p-2 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-6 p-6">
              {/* Main content */}
              <div className="flex-1 space-y-6">
                {/* Description */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AlignLeft className="w-4 h-4 text-gray-400" />
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</h3>
                  </div>
                  {editingDesc ? (
                    <div>
                      <textarea
                        autoFocus
                        className="w-full text-sm text-gray-700 border border-gray-200 rounded-lg p-3 outline-none focus:border-brand-400 resize-none min-h-[100px]"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add a description..."
                      />
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" onClick={saveDescription} className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-7">Save</Button>
                        <Button size="sm" variant="ghost" onClick={() => { setDescription(card.description || ""); setEditingDesc(false); }} className="text-xs h-7">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="text-sm text-gray-600 cursor-pointer hover:bg-gray-50 rounded-lg p-3 min-h-[60px] border border-transparent hover:border-gray-200 transition-all"
                      onClick={() => setEditingDesc(true)}
                    >
                      {description || <span className="text-gray-400 italic">Click to add description...</span>}
                    </div>
                  )}
                </div>

                {/* Checklist */}
                {(totalItems > 0 || addingChecklist) && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-gray-400" />
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Checklist {totalItems > 0 && `(${completedItems}/${totalItems})`}
                        </h3>
                      </div>
                    </div>
                    {totalItems > 0 && (
                      <div className="mb-3">
                        <div className="w-full bg-gray-100 rounded-full h-1.5 mb-3">
                          <div className="bg-green-500 h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
                        </div>
                        <div className="space-y-1.5">
                          {card.card_checklist_items.map((item) => (
                            <div key={item.id} className="flex items-center gap-2.5 group">
                              <button
                                onClick={() => toggleChecklistItem(item)}
                                className={cn("w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors",
                                  item.completed ? "bg-green-500 border-green-500" : "border-gray-300 hover:border-brand-400"
                                )}
                              >
                                {item.completed && <Check className="w-2.5 h-2.5 text-white" />}
                              </button>
                              <span className={cn("text-sm flex-1", item.completed ? "line-through text-gray-400" : "text-gray-700")}>
                                {item.title}
                              </span>
                              <button
                                onClick={() => deleteChecklistItem(item.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 text-gray-300 transition-all"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {addingChecklist ? (
                      <div className="flex gap-2">
                        <input
                          autoFocus
                          className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-brand-400"
                          placeholder="Add item..."
                          value={newChecklistItem}
                          onChange={(e) => setNewChecklistItem(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") addChecklistItem(); if (e.key === "Escape") setAddingChecklist(false); }}
                        />
                        <Button size="sm" onClick={addChecklistItem} className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9">Add</Button>
                        <Button size="sm" variant="ghost" onClick={() => setAddingChecklist(false)} className="text-xs h-9">Cancel</Button>
                      </div>
                    ) : (
                      <button onClick={() => setAddingChecklist(true)} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700">
                        <Plus className="w-3.5 h-3.5" /> Add item
                      </button>
                    )}
                  </div>
                )}

                {/* Attachments */}
                {(card.attachments?.length || 0) > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Paperclip className="w-4 h-4 text-gray-400" />
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Attachments</h3>
                    </div>
                    <div className="space-y-2">
                      {card.attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg hover:border-brand-200 hover:bg-brand-50/30 transition-all group"
                        >
                          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                            {att.file_type?.startsWith("image/") ? "🖼️" : "📄"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800 font-medium truncate">{att.file_name}</p>
                            {att.file_size && <p className="text-xs text-gray-400">{formatFileSize(att.file_size)}</p>}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-4 h-4 text-gray-400" />
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Comments {(card.comments?.length || 0) > 0 && `(${card.comments.length})`}
                    </h3>
                  </div>

                  {/* Add comment */}
                  <div className="flex gap-2 mb-4">
                    <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-xs font-semibold text-brand-700 flex-shrink-0">
                      Y
                    </div>
                    <div className="flex-1">
                      <textarea
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-brand-400 resize-none min-h-[72px]"
                        placeholder="Write a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter" && e.metaKey) addComment(); }}
                      />
                      {newComment && (
                        <Button size="sm" onClick={addComment} className="mt-2 bg-brand-600 hover:bg-brand-700 text-white text-xs h-7">
                          Comment
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Comment list */}
                  <div className="space-y-3">
                    {(card.comments || []).map((comment: any) => (
                      <div key={comment.id} className="flex gap-2 group">
                        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600 flex-shrink-0">
                          {(comment.user?.name || comment.user?.email || "?")[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs font-semibold text-gray-800">{comment.user?.name || comment.user?.email}</span>
                            <span className="text-[10px] text-gray-400">{format(new Date(comment.created_at), "MMM d, h:mm a")}</span>
                          </div>
                          <p className="text-sm text-gray-700 mt-0.5">{comment.content}</p>
                        </div>
                        {comment.user_id === currentUserId && (
                          <button onClick={() => deleteComment(comment.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 transition-all">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="w-44 space-y-3 flex-shrink-0">
                <SidebarSection title="Priority">
                  <div className="space-y-1">
                    {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                      <button
                        key={key}
                        onClick={() => setPriority(key)}
                        className={cn("w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors",
                          card.priority === key ? `${cfg.bg} ${cfg.color} font-medium` : "hover:bg-gray-50 text-gray-600"
                        )}
                      >
                        <span className={cn("w-2 h-2 rounded-full", card.priority === key ? "bg-current" : "bg-gray-300")} />
                        {cfg.label}
                      </button>
                    ))}
                  </div>
                </SidebarSection>

                <SidebarSection title="Due Date">
                  <input
                    type="date"
                    className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-brand-400"
                    value={card.due_date ? format(new Date(card.due_date), "yyyy-MM-dd") : ""}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </SidebarSection>

                <SidebarSection title="Labels">
                  <div className="space-y-1">
                    {LABEL_COLORS.map((label) => (
                      <button
                        key={label.id}
                        onClick={() => toggleLabel(label.id)}
                        className={cn("w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors",
                          (card.labels || []).includes(label.id) ? `${label.bg} ${label.text} font-medium` : "hover:bg-gray-50 text-gray-600"
                        )}
                      >
                        <span className="w-3 h-3 rounded" style={{ backgroundColor: label.hex }} />
                        {label.label}
                        {(card.labels || []).includes(label.id) && <Check className="w-3 h-3 ml-auto" />}
                      </button>
                    ))}
                  </div>
                </SidebarSection>

                <SidebarSection title="Checklist">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs h-7"
                    onClick={() => setAddingChecklist(true)}
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add items
                  </Button>
                </SidebarSection>

                <SidebarSection title="Attachments">
                  <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs h-7"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload className="w-3 h-3 mr-1" />
                    {uploading ? "Uploading..." : "Upload file"}
                  </Button>
                </SidebarSection>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}

function SidebarSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{title}</p>
      {children}
    </div>
  );
}
