"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, LayoutDashboard, Clock, CheckSquare, Bell, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase";
import { WorkspaceSwitcher } from "@/components/workspace/WorkspaceSwitcher";
import { BoardCard } from "@/components/board/BoardCard";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { CreateWorkspaceModal } from "@/components/modals/CreateWorkspaceModal";
import { CreateBoardModal } from "@/components/modals/CreateBoardModal";
import type { Workspace, Board, User, ActivityLog } from "@/types/database";

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [recentBoards, setRecentBoards] = useState<Board[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeWorkspace) loadBoards(activeWorkspace.id);
  }, [activeWorkspace]);

  async function loadData() {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) { router.push("/login"); return; }

    const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();
    setUser(profile);

    const { data: memberRows } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", authUser.id)
      .eq("invite_accepted", true);

    if (memberRows && memberRows.length > 0) {
      const ids = memberRows.map((m) => m.workspace_id);
      const { data: ws } = await supabase.from("workspaces").select("*").in("id", ids).order("created_at", { ascending: false });
      setWorkspaces(ws || []);
      if (ws && ws.length > 0) setActiveWorkspace(ws[0]);
    }

    setLoading(false);
  }

  async function loadBoards(workspaceId: string) {
    const { data } = await supabase
      .from("boards")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("updated_at", { ascending: false });
    setBoards(data || []);
    setRecentBoards((data || []).slice(0, 6));

    const { data: logs } = await supabase
      .from("activity_logs")
      .select("*, user:users(name, avatar_url)")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(20);
    setActivity(logs as any || []);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-400">
          <Zap className="w-5 h-5 text-brand-500 animate-pulse" />
          <span className="text-sm">Loading your workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-60 bg-white border-r border-gray-100 flex flex-col z-40">
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-600 rounded-md flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-semibold text-gray-900 text-sm">FlowBoard</span>
          </div>
        </div>

        {/* Workspace switcher */}
        <div className="px-3 py-3 border-b border-gray-100">
          <WorkspaceSwitcher
            workspaces={workspaces}
            active={activeWorkspace}
            onSelect={setActiveWorkspace}
            onCreateNew={() => setShowCreateWorkspace(true)}
          />
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5">
          <NavItem icon={LayoutDashboard} label="Dashboard" active />
          <NavItem icon={Clock} label="Recent" />
          <NavItem icon={CheckSquare} label="My Tasks" />
          <NavItem icon={Bell} label="Notifications" />
        </nav>

        {/* User */}
        {user && (
          <div className="p-3 border-t border-gray-100">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-gray-50 cursor-pointer">
              <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-semibold flex-shrink-0">
                {user.name ? user.name[0].toUpperCase() : user.email[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">{user.name || "User"}</p>
                <p className="text-xs text-gray-400 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="ml-60 min-h-screen">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-30">
          <div>
            <h1 className="text-sm font-semibold text-gray-900">
              {activeWorkspace ? activeWorkspace.name : "Dashboard"}
            </h1>
          </div>
          {activeWorkspace && (
            <Button
              size="sm"
              className="bg-brand-600 hover:bg-brand-700 text-white"
              onClick={() => setShowCreateBoard(true)}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              New Board
            </Button>
          )}
        </header>

        <div className="p-6">
          {workspaces.length === 0 ? (
            <EmptyState onCreateWorkspace={() => setShowCreateWorkspace(true)} />
          ) : (
            <div className="max-w-6xl">
              {/* Stats row */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <StatCard label="Total Boards" value={boards.length} icon="📋" />
                <StatCard label="Active Projects" value={boards.filter(b => b.visibility === 'workspace').length} icon="🚀" />
                <StatCard label="Team Members" value={0} icon="👥" />
              </div>

              {/* Recent boards */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-gray-900">Recent Boards</h2>
                  <Button variant="ghost" size="sm" className="text-xs text-gray-500">
                    View all
                  </Button>
                </div>
                {recentBoards.length === 0 ? (
                  <div className="grid grid-cols-3 gap-4">
                    <button
                      onClick={() => setShowCreateBoard(true)}
                      className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-brand-300 hover:text-brand-500 transition-colors"
                    >
                      <Plus className="w-6 h-6" />
                      <span className="text-sm font-medium">Create first board</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {recentBoards.map((board, i) => (
                      <motion.div
                        key={board.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <BoardCard
                          board={board}
                          onClick={() => router.push(`/workspace/${board.workspace_id}/board/${board.id}`)}
                        />
                      </motion.div>
                    ))}
                    <button
                      onClick={() => setShowCreateBoard(true)}
                      className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-brand-300 hover:text-brand-500 transition-colors min-h-[100px]"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-sm">New Board</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Activity feed */}
              <div>
                <h2 className="text-sm font-semibold text-gray-900 mb-4">Recent Activity</h2>
                <ActivityFeed activity={activity as any} />
              </div>
            </div>
          )}
        </div>
      </main>

      {showCreateWorkspace && (
        <CreateWorkspaceModal
          userId={user?.id || ""}
          onClose={() => setShowCreateWorkspace(false)}
          onCreated={(ws) => {
            setWorkspaces((prev) => [ws, ...prev]);
            setActiveWorkspace(ws);
            setShowCreateWorkspace(false);
          }}
        />
      )}
      {showCreateBoard && activeWorkspace && (
        <CreateBoardModal
          workspace={activeWorkspace}
          userId={user?.id || ""}
          onClose={() => setShowCreateBoard(false)}
          onCreated={(board) => {
            setBoards((prev) => [board, ...prev]);
            setRecentBoards((prev) => [board, ...prev].slice(0, 6));
            setShowCreateBoard(false);
          }}
        />
      )}
    </div>
  );
}

function NavItem({ icon: Icon, label, active }: { icon: any; label: string; active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${active ? "bg-brand-50 text-brand-700 font-medium" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function EmptyState({ onCreateWorkspace }: { onCreateWorkspace: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mb-4">
        <Zap className="w-8 h-8 text-brand-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome to FlowBoard</h2>
      <p className="text-gray-500 text-sm mb-6 max-w-xs">Create your first workspace to start managing projects and collaborating with your team.</p>
      <Button className="bg-brand-600 hover:bg-brand-700 text-white" onClick={onCreateWorkspace}>
        <Plus className="w-4 h-4 mr-2" />
        Create workspace
      </Button>
    </div>
  );
}
