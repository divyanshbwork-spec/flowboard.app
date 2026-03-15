"use client";

import { formatDistanceToNow } from "date-fns";
import { ArrowRight, MessageSquare, Paperclip, Plus, Move } from "lucide-react";

const ACTION_CONFIG: Record<string, { icon: any; color: string; label: (meta: any) => string }> = {
  card_created: { icon: Plus, color: "text-green-600 bg-green-50", label: (m) => `created card "${m.title}"` },
  card_moved: { icon: Move, color: "text-blue-600 bg-blue-50", label: () => "moved a card" },
  comment_added: { icon: MessageSquare, color: "text-purple-600 bg-purple-50", label: () => "added a comment" },
  file_uploaded: { icon: Paperclip, color: "text-orange-600 bg-orange-50", label: (m) => `uploaded "${m.file_name}"` },
  description_updated: { icon: ArrowRight, color: "text-gray-600 bg-gray-100", label: () => "updated description" },
};

interface ActivityFeedProps {
  activity: Array<{
    id: string;
    action: string;
    metadata: any;
    created_at: string;
    user?: { name?: string | null; avatar_url?: string | null; email?: string };
  }>;
}

export function ActivityFeed({ activity }: ActivityFeedProps) {
  if (activity.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-8 text-center shadow-sm">
        <p className="text-sm text-gray-400">No activity yet. Start by creating a card.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {activity.map((item, i) => {
        const cfg = ACTION_CONFIG[item.action] || ACTION_CONFIG.card_created;
        const Icon = cfg.icon;
        const userName = item.user?.name || item.user?.email?.split("@")[0] || "Someone";
        const label = cfg.label(item.metadata || {});

        return (
          <div key={item.id} className={`flex items-start gap-3 px-4 py-3 ${i !== activity.length - 1 ? "border-b border-gray-50" : ""}`}>
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.color}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700">
                <span className="font-medium text-gray-900">{userName}</span>{" "}
                {label}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
