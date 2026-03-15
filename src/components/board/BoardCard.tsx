"use client";

import { LayoutGrid, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import type { Board } from "@/types/database";

interface BoardCardProps {
  board: Board;
  onClick: () => void;
}

export function BoardCard({ board, onClick }: BoardCardProps) {
  const color = board.cover_color || "#4f46e5";

  return (
    <button
      onClick={onClick}
      className="w-full text-left group bg-white rounded-xl border border-gray-100 overflow-hidden shadow-card hover:shadow-card-hover hover:border-gray-200 transition-all duration-200"
    >
      {/* Color strip */}
      <div className="h-2" style={{ backgroundColor: color }} />

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <LayoutGrid className="w-4 h-4" style={{ color }} />
          </div>
          <MoreHorizontal className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1">{board.title}</h3>
        {board.description && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{board.description}</p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize
            ${board.visibility === "client" ? "bg-purple-50 text-purple-600" : "bg-gray-100 text-gray-500"}`}>
            {board.visibility}
          </span>
          <span className="text-[10px] text-gray-400">{format(new Date(board.updated_at), "MMM d")}</span>
        </div>
      </div>
    </button>
  );
}
