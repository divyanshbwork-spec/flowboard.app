"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Plus, Settings, Users, ArrowLeft, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase";
import { ListColumn } from "@/components/board/ListColumn";
import { TaskCard } from "@/components/cards/TaskCard";
import { TaskModal } from "@/components/modals/TaskModal";
import { InviteMemberModal } from "@/components/modals/InviteMemberModal";
import type { Board, List, Card, CardWithMembers, BoardWithLists } from "@/types/database";

export default function BoardPage() {
  const { workspaceId, boardId } = useParams<{ workspaceId: string; boardId: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [board, setBoard] = useState<Board | null>(null);
  const [lists, setLists] = useState<List[]>([]);
  const [cards, setCards] = useState<Record<string, CardWithMembers[]>>({});
  const [activeCard, setActiveCard] = useState<CardWithMembers | null>(null);
  const [selectedCard, setSelectedCard] = useState<CardWithMembers | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [addingList, setAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  useEffect(() => {
    loadBoard();
    setupRealtime();
  }, [boardId]);

  async function loadBoard() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }
    setCurrentUserId(user.id);

    const { data: boardData } = await supabase
      .from("boards")
      .select("*")
      .eq("id", boardId)
      .single();

    if (!boardData) { router.push("/dashboard"); return; }
    setBoard(boardData);

    await refreshBoardData();
    setLoading(false);
  }

  async function refreshBoardData() {
    const { data: listsData } = await supabase
      .from("lists")
      .select("*")
      .eq("board_id", boardId)
      .order("position");

    setLists(listsData || []);

    const { data: cardsData } = await supabase
      .from("cards")
      .select(`
        *,
        card_members(*, user:users(*)),
        card_checklist_items(*),
        comments(*, user:users(*)),
        attachments(*)
      `)
      .eq("board_id", boardId)
      .order("position");

    const grouped: Record<string, CardWithMembers[]> = {};
    (listsData || []).forEach((l) => { grouped[l.id] = []; });
    (cardsData || []).forEach((c) => {
      if (!grouped[c.list_id]) grouped[c.list_id] = [];
      grouped[c.list_id].push(c as CardWithMembers);
    });
    setCards(grouped);
  }

  function setupRealtime() {
    const channel = supabase
      .channel(`board-${boardId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "cards", filter: `board_id=eq.${boardId}` }, () => {
        refreshBoardData();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "lists", filter: `board_id=eq.${boardId}` }, () => {
        refreshBoardData();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () => {
        if (selectedCard) refreshSelectedCard(selectedCard.id);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }

  async function refreshSelectedCard(cardId: string) {
    const { data } = await supabase
      .from("cards")
      .select(`*, card_members(*, user:users(*)), card_checklist_items(*), comments(*, user:users(*)), attachments(*)`)
      .eq("id", cardId)
      .single();
    if (data) setSelectedCard(data as CardWithMembers);
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const card = Object.values(cards).flat().find((c) => c.id === active.id);
    if (card) setActiveCard(card);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeListId = Object.keys(cards).find((listId) =>
      cards[listId].some((c) => c.id === activeId)
    );

    let overListId = Object.keys(cards).find((listId) =>
      cards[listId].some((c) => c.id === overId)
    );

    if (!overListId && lists.some((l) => l.id === overId)) {
      overListId = overId;
    }

    if (!activeListId || !overListId || activeListId === overListId) return;

    setCards((prev) => {
      const activeCards = [...(prev[activeListId] || [])];
      const overCards = [...(prev[overListId] || [])];
      const cardIdx = activeCards.findIndex((c) => c.id === activeId);
      if (cardIdx === -1) return prev;
      const [moved] = activeCards.splice(cardIdx, 1);
      overCards.push(moved);
      return { ...prev, [activeListId]: activeCards, [overListId]: overCards };
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeListId = Object.keys(cards).find((listId) =>
      cards[listId].some((c) => c.id === activeId)
    );
    const overListId =
      Object.keys(cards).find((listId) => cards[listId].some((c) => c.id === overId)) ||
      (lists.some((l) => l.id === overId) ? overId : undefined);

    if (!activeListId || !overListId) return;

    if (activeListId === overListId) {
      const listCards = [...cards[activeListId]];
      const oldIdx = listCards.findIndex((c) => c.id === activeId);
      const newIdx = listCards.findIndex((c) => c.id === overId);
      if (oldIdx !== newIdx) {
        const reordered = arrayMove(listCards, oldIdx, newIdx);
        setCards((prev) => ({ ...prev, [activeListId]: reordered }));
        await Promise.all(
          reordered.map((card, idx) =>
            supabase.from("cards").update({ position: idx }).eq("id", card.id)
          )
        );
      }
    } else {
      const updatedCards = cards[overListId];
      const newPos = updatedCards.findIndex((c) => c.id === activeId);
      await supabase.from("cards").update({ list_id: overListId, position: newPos >= 0 ? newPos : 0 }).eq("id", activeId);

      await supabase.from("activity_logs").insert({
        workspace_id: workspaceId,
        board_id: boardId,
        card_id: activeId,
        user_id: currentUserId,
        action: "card_moved",
        metadata: { from_list: activeListId, to_list: overListId },
      });
    }
  };

  const addList = async () => {
    if (!newListTitle.trim()) return;
    const position = lists.length;
    const { data } = await supabase
      .from("lists")
      .insert({ board_id: boardId, title: newListTitle.trim(), position })
      .select()
      .single();
    if (data) {
      setLists((prev) => [...prev, data]);
      setCards((prev) => ({ ...prev, [data.id]: [] }));
      setNewListTitle("");
      setAddingList(false);
    }
  };

  const addCard = async (listId: string, title: string) => {
    const position = (cards[listId] || []).length;
    const { data } = await supabase
      .from("cards")
      .insert({
        list_id: listId,
        board_id: boardId,
        title,
        position,
        created_by: currentUserId,
        labels: [],
        priority: "none",
      })
      .select()
      .single();
    if (data) {
      const newCard = { ...data, card_members: [], card_checklist_items: [], comments: [], attachments: [] } as CardWithMembers;
      setCards((prev) => ({ ...prev, [listId]: [...(prev[listId] || []), newCard] }));
      await supabase.from("activity_logs").insert({
        workspace_id: workspaceId,
        board_id: boardId,
        card_id: data.id,
        user_id: currentUserId,
        action: "card_created",
        metadata: { title },
      });
    }
  };

  const updateList = async (listId: string, title: string) => {
    await supabase.from("lists").update({ title }).eq("id", listId);
    setLists((prev) => prev.map((l) => l.id === listId ? { ...l, title } : l));
  };

  const deleteList = async (listId: string) => {
    await supabase.from("lists").delete().eq("id", listId);
    setLists((prev) => prev.filter((l) => l.id !== listId));
    setCards((prev) => { const n = { ...prev }; delete n[listId]; return n; });
  };

  const openCard = async (card: CardWithMembers) => {
    const { data } = await supabase
      .from("cards")
      .select(`*, card_members(*, user:users(*)), card_checklist_items(*), comments(*, user:users(*)), attachments(*)`)
      .eq("id", card.id)
      .single();
    setSelectedCard(data as CardWithMembers);
  };

  const deleteCard = async (cardId: string, listId: string) => {
    await supabase.from("cards").delete().eq("id", cardId);
    setCards((prev) => ({ ...prev, [listId]: (prev[listId] || []).filter((c) => c.id !== cardId) }));
    setSelectedCard(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-400">
          <Zap className="w-5 h-5 text-brand-500 animate-pulse" />
          <span className="text-sm">Loading board...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Board header */}
      <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")} className="text-gray-500">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div className="w-px h-5 bg-gray-200" />
          {board && (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded" style={{ backgroundColor: board.cover_color || "#4f46e5" }} />
              <h1 className="font-semibold text-gray-900 text-sm">{board.title}</h1>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowInvite(true)} className="text-gray-600">
            <Users className="w-4 h-4 mr-1.5" />
            Invite
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-600">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-3 p-4 h-full min-h-[calc(100vh-56px)] items-start">
            {lists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                cards={cards[list.id] || []}
                onAddCard={addCard}
                onCardClick={openCard}
                onUpdateList={updateList}
                onDeleteList={deleteList}
              />
            ))}

            {/* Add list button */}
            <div className="flex-shrink-0 w-64">
              {addingList ? (
                <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
                  <input
                    autoFocus
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-brand-400 mb-2"
                    placeholder="List name..."
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addList();
                      if (e.key === "Escape") { setAddingList(false); setNewListTitle(""); }
                    }}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addList} className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-7">
                      Add list
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { setAddingList(false); setNewListTitle(""); }} className="text-xs h-7">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setAddingList(true)}
                  className="w-full bg-white/70 hover:bg-white border border-dashed border-gray-300 hover:border-gray-400 rounded-xl py-3 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add list
                </button>
              )}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeCard && (
            <div className="rotate-2 opacity-90">
              <TaskCard card={activeCard} onClick={() => {}} isDragging />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {selectedCard && (
        <TaskModal
          card={selectedCard}
          workspaceId={workspaceId}
          boardId={boardId}
          currentUserId={currentUserId}
          onClose={() => setSelectedCard(null)}
          onUpdate={(updated) => {
            setSelectedCard(updated);
            setCards((prev) => {
              const listId = updated.list_id;
              return {
                ...prev,
                [listId]: (prev[listId] || []).map((c) => c.id === updated.id ? updated : c),
              };
            });
          }}
          onDelete={(cardId) => deleteCard(cardId, selectedCard.list_id)}
        />
      )}

      {showInvite && board && (
        <InviteMemberModal
          workspaceId={workspaceId}
          onClose={() => setShowInvite(false)}
        />
      )}
    </div>
  );
}
