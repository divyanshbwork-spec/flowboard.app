import { create } from "zustand";
import type { User, Workspace, Notification } from "@/types/database";

interface AppState {
  user: User | null;
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  notifications: Notification[];
  unreadCount: number;

  setUser: (user: User | null) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
  setActiveWorkspace: (workspace: Workspace | null) => void;
  addWorkspace: (workspace: Workspace) => void;
  updateWorkspace: (id: string, updates: Partial<Workspace>) => void;
  setNotifications: (notifications: Notification[]) => void;
  markNotificationsRead: (ids: string[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  workspaces: [],
  activeWorkspace: null,
  notifications: [],
  unreadCount: 0,

  setUser: (user) => set({ user }),
  setWorkspaces: (workspaces) => set({ workspaces }),
  setActiveWorkspace: (workspace) => set({ activeWorkspace: workspace }),
  addWorkspace: (workspace) =>
    set((state) => ({ workspaces: [workspace, ...state.workspaces] })),
  updateWorkspace: (id, updates) =>
    set((state) => ({
      workspaces: state.workspaces.map((w) =>
        w.id === id ? { ...w, ...updates } : w
      ),
      activeWorkspace:
        state.activeWorkspace?.id === id
          ? { ...state.activeWorkspace, ...updates }
          : state.activeWorkspace,
    })),
  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
    }),
  markNotificationsRead: (ids) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        ids.includes(n.id) ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(
        0,
        state.notifications.filter((n) => !n.read && !ids.includes(n.id)).length
      ),
    })),
}));
