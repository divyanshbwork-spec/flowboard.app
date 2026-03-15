"use client";

import { useState, useRef } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SortableTaskCard } from "@/components/cards/SortableTaskCard";
import type { List, CardWithMembers } from "@/types/database";

interface ListColumnProps {
  list: List;
  cards: CardWithMembers[];
  onAddCard: (listId: string, title: string) => void;
  onCardClick: (card: CardWithMembers) => void;
  onUpdateList: (listId: string, title: string) => void;
  onDeleteList: (listId: string) => void;
}

export function ListColumn({ list, cards, onAddCard, onCardClick, onUpdateList, onDeleteList }: ListColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: list.id });
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(list.title);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(list.id, newCardTitle.trim());
      setNewCardTitle("");
      setAddingCard(false);
    }
  };

  const handleTitleSave = () => {
    if (titleValue.trim() && titleValue !== list.title) {
      onUpdateList(list.id, titleValue.trim());
    }
    setEditingTitle(false);
  };

  return (
    <div className={`flex-shrink-0 w-64 flex flex-col rounded-xl border transition-colors ${isOver ? "border-brand-300 bg-brand-50/30" : "border-gray-200 bg-gray-100/50"}`}>
      {/* Column header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        {editingTitle ? (
          <input
            autoFocus
            className="flex-1 text-sm font-semibold bg-white border border-brand-300 rounded px-2 py-0.5 outline-none mr-2"
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTitleSave();
              if (e.key === "Escape") { setTitleValue(list.title); setEditingTitle(false); }
            }}
          />
        ) : (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wider truncate">
              {list.title}
            </h3>
            <span className="text-xs text-gray-400 bg-gray-200 rounded-full px-1.5 py-0.5 font-medium flex-shrink-0">
              {cards.length}
            </span>
          </div>
        )}

        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600 transition-colors"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-7 z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[140px]" ref={menuRef}>
              <button
                onClick={() => { setEditingTitle(true); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
              >
                <Pencil className="w-3 h-3" /> Rename
              </button>
              <button
                onClick={() => { onDeleteList(list.id); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-3 h-3" /> Delete list
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <div
        ref={setNodeRef}
        className="flex-1 px-2 pb-2 space-y-2 min-h-[40px]"
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <SortableTaskCard key={card.id} card={card} onClick={() => onCardClick(card)} />
          ))}
        </SortableContext>

        {/* Add card form */}
        {addingCard && (
          <div className="bg-white rounded-lg border border-gray-200 p-2.5 shadow-sm">
            <textarea
              autoFocus
              className="w-full text-sm resize-none outline-none text-gray-800 placeholder:text-gray-400 min-h-[60px]"
              placeholder="Card title..."
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAddCard(); }
                if (e.key === "Escape") { setAddingCard(false); setNewCardTitle(""); }
              }}
            />
            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={handleAddCard} className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-7 px-3">
                Add
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setAddingCard(false); setNewCardTitle(""); }} className="text-xs h-7">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add card button */}
      {!addingCard && (
        <button
          onClick={() => setAddingCard(true)}
          className="mx-2 mb-2 flex items-center gap-1.5 px-2 py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add card
        </button>
      )}
    </div>
  );
}
