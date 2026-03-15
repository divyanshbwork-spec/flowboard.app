import { useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase";

type ChangeHandler = () => void;

export function useRealtimeBoard(boardId: string, onCardChange: ChangeHandler, onListChange: ChangeHandler, onCommentChange: ChangeHandler) {
  const supabase = createClient();

  useEffect(() => {
    if (!boardId) return;

    const channel = supabase
      .channel(`board-realtime-${boardId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cards", filter: `board_id=eq.${boardId}` },
        onCardChange
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lists", filter: `board_id=eq.${boardId}` },
        onListChange
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "card_checklist_items" },
        onCardChange
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments" },
        onCommentChange
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [boardId]);
}
