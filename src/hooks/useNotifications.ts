import { useEffect } from "react";
import { createClient } from "@/lib/supabase";
import { useAppStore } from "@/lib/store";

export function useNotifications() {
  const supabase = createClient();
  const { notifications, unreadCount, setNotifications, markNotificationsRead } = useAppStore();

  useEffect(() => {
    fetchNotifications();
    const channel = subscribeToNotifications();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function fetchNotifications() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    setNotifications(data || []);
  }

  function subscribeToNotifications() {
    return supabase
      .channel("user-notifications")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, (payload) => {
        const { setNotifications } = useAppStore.getState();
        const current = useAppStore.getState().notifications;
        setNotifications([payload.new as any, ...current]);
      })
      .subscribe();
  }

  async function markRead(ids: string[]) {
    markNotificationsRead(ids);
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
  }

  return { notifications, unreadCount, markRead, refetch: fetchNotifications };
}
