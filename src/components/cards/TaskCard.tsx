"use client";

import { Calendar, MessageSquare, Paperclip, CheckSquare } from "lucide-react";
import { format, isPast, isToday } from "date-fns";
import { LABEL_COLORS, PRIORITY_CONFIG, cn } from "@/lib/utils";
import type { CardWithMembers } from "@/types/database";

interface TaskCardProps {
  card: CardWithMembers;
  onClick: () => void;
  isDragging?: boolean;
}

export function TaskCard({ card, onClick, isDragging }: TaskCardProps) {
  const completedItems = card.card_checklist_items?.filter((i) => i.completed).length || 0;
  const totalItems = card.card_checklist_items?.length || 0;
  const dueDate = card.due_date ? new Date(card.due_date) : null;
  const isOverdue = dueDate && isPast(dueDate) && !isToday(dueDate);
  const isDueToday = dueDate && isToday(dueDate);
  const priority = PRIORITY_CONFIG[card.priority || "none"];

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-lg border border-gray-200 p-3 cursor-pointer group",
        "hover:border-brand-300 hover:shadow-card-hover transition-all duration-150",
        isDragging && "rotate-2 shadow-modal opacity-90"
      )}
    >
      {/* Labels */}
      {card.labels && card.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {card.labels.slice(0, 3).map((label) => {
            const color = LABEL_COLORS.find((c) => c.id === label);
            return color ? (
              <span key={label} className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${color.bg} ${color.text}`}>
                {color.label}
              </span>
            ) : null;
          })}
        </div>
      )}

      {/* Title */}
      <p className="text-sm text-gray-800 font-medium leading-snug mb-2 line-clamp-2">
        {card.title}
      </p>

      {/* Priority badge */}
      {card.priority && card.priority !== "none" && (
        <div className={cn("inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded mb-2", priority.bg, priority.color)}>
          <span className="w-1 h-1 rounded-full bg-current" />
          {priority.label}
        </div>
      )}

      {/* Footer row */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          {/* Due date */}
          {dueDate && (
            <span className={cn(
              "flex items-center gap-1 text-[10px] font-medium",
              isOverdue ? "text-red-600" : isDueToday ? "text-orange-500" : "text-gray-400"
            )}>
              <Calendar className="w-3 h-3" />
              {format(dueDate, "MMM d")}
            </span>
          )}

          {/* Checklist */}
          {totalItems > 0 && (
            <span className={cn("flex items-center gap-1 text-[10px]", completedItems === totalItems ? "text-green-600" : "text-gray-400")}>
              <CheckSquare className="w-3 h-3" />
              {completedItems}/{totalItems}
            </span>
          )}

          {/* Comments */}
          {(card.comments?.length || 0) > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-gray-400">
              <MessageSquare className="w-3 h-3" />
              {card.comments?.length}
            </span>
          )}

          {/* Attachments */}
          {(card.attachments?.length || 0) > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-gray-400">
              <Paperclip className="w-3 h-3" />
              {card.attachments?.length}
            </span>
          )}
        </div>

        {/* Assignees */}
        {card.card_members && card.card_members.length > 0 && (
          <div className="flex -space-x-1">
            {card.card_members.slice(0, 3).map((member) => (
              <div
                key={member.id}
                title={member.user?.name || member.user?.email}
                className="w-5 h-5 rounded-full bg-brand-100 border border-white flex items-center justify-center text-[9px] font-semibold text-brand-700 uppercase"
              >
                {(member.user?.name || member.user?.email || "?")[0]}
              </div>
            ))}
            {card.card_members.length > 3 && (
              <div className="w-5 h-5 rounded-full bg-gray-100 border border-white flex items-center justify-center text-[9px] text-gray-500">
                +{card.card_members.length - 3}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
