import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("skeleton rounded-lg", className)} {...props} />
  );
}

export function BoardSkeleton() {
  return (
    <div className="flex gap-3 p-4">
      {[1, 2, 3, 4].map((col) => (
        <div key={col} className="flex-shrink-0 w-64 space-y-2">
          <Skeleton className="h-6 w-32 mb-3" />
          {Array.from({ length: col === 2 ? 4 : col === 1 ? 2 : 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-100 p-3 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-3/4" />
              <div className="flex justify-between pt-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="p-6 max-w-6xl space-y-8">
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
            <Skeleton className="h-3 w-24 mb-3" />
            <Skeleton className="h-8 w-12" />
          </div>
        ))}
      </div>
      <div>
        <Skeleton className="h-5 w-32 mb-4" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="h-2 bg-gray-100" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export { Skeleton };
