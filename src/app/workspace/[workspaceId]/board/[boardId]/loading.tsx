import { BoardSkeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Zap } from "lucide-react";

export default function BoardLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="skeleton h-8 w-20 rounded-lg" />
          <div className="skeleton h-5 w-32 rounded" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-8 w-20 rounded-lg" />
          <div className="skeleton h-8 w-8 rounded-lg" />
        </div>
      </header>
      <BoardSkeleton />
    </div>
  );
}
