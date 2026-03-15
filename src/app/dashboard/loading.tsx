import { DashboardSkeleton } from "@/components/ui/skeleton";
import { Zap } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Skeleton sidebar */}
      <aside className="fixed inset-y-0 left-0 w-60 bg-white border-r border-gray-100 flex flex-col z-40">
        <div className="h-14 flex items-center px-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-600 rounded-md flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-semibold text-gray-900 text-sm">FlowBoard</span>
          </div>
        </div>
        <div className="px-3 py-3">
          <div className="skeleton h-10 rounded-lg" />
        </div>
        <div className="px-3 space-y-1 mt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-8 rounded-lg" />
          ))}
        </div>
      </aside>
      <main className="ml-60">
        <div className="h-14 bg-white border-b border-gray-100 skeleton" />
        <DashboardSkeleton />
      </main>
    </div>
  );
}
