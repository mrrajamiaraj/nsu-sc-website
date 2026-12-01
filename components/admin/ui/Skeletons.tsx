import { Skeleton } from "@/components/admin/ui/Backstage";

// What an admin page looks like while its data streams in (each route's loading.tsx). Same
// rhythm as the real pages: two-line title, stat strip, then rows or the editor's cards beside
// the live card. Only the shell's chrome is real; these are grey blocks.

const card = "rounded-[14px] border border-hi/[0.08] bg-surface p-5 sm:p-6";

function Header({ stats = true }: { stats?: boolean }) {
  return (
    <div>
      <Skeleton className="h-3 w-48 rounded" />
      <Skeleton className="mt-3 h-10 w-40 rounded-md" />
      <Skeleton className="mt-2 h-10 w-56 rounded-md" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl rounded" />
      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[88px] rounded-[14px]" />
          ))}
        </div>
      )}
    </div>
  );
}

function Loading({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label} className="space-y-8">
      {children}
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** A module's list: header, stats and a column of rows. */
export function ListSkeleton() {
  return (
    <Loading label="Loading the list">
      <Header />
      <div className="space-y-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${card} flex items-center gap-4 !py-4`}>
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
            </div>
            <Skeleton className="h-9 w-9 rounded-[10px]" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** An editor: header, numbered form cards and the sticky live card. */
export function EditorSkeleton() {
  return (
    <Loading label="Loading the editor">
      <Header stats={false} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="order-2 space-y-6 lg:order-1">
          {[0, 1].map((i) => (
            <div key={i} className={`${card} space-y-5`}>
              <Skeleton className="h-3 w-24 rounded" />
              {[0, 1, 2].map((j) => (
                <div key={j} className="space-y-2">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-11 w-full rounded-[10px]" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className={`${card} order-1 lg:order-2`}>
          <Skeleton className="h-3 w-20 rounded" />
          <Skeleton className="mx-auto mt-4 aspect-[3/4] w-[200px] rounded-[14px]" />
        </div>
      </div>
    </Loading>
  );
}

/** The Control Room: scoreboard, next up and the side panels. */
export function DashboardSkeleton() {
  return (
    <Loading label="Loading the Control Room">
      <Header stats={false} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-[96px] rounded-[14px]" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="h-[260px] rounded-[14px]" />
        <Skeleton className="h-[260px] rounded-[14px]" />
      </div>
      <FitnessSkeleton />
    </Loading>
  );
}

/** The Fitness check while its checks run (the rest of the Control Room shows first). */
export function FitnessSkeleton() {
  return (
    <div className={`${card} space-y-4`} aria-hidden>
      <Skeleton className="h-5 w-40 rounded" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
          <Skeleton className="h-4 w-2/3 rounded" />
        </div>
      ))}
    </div>
  );
}
