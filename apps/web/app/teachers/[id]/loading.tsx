export default function TeacherLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 min-[768px]:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
        <div className="hidden rounded-2xl bg-navy p-6 lg:block">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 animate-pulse rounded-2xl bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-2/3 animate-pulse rounded bg-white/10" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-white/10" />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-white/[0.06]" />
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <div className="h-10 flex-1 animate-pulse rounded-xl bg-shell" />
            <div className="hidden h-10 w-32 animate-pulse rounded-xl bg-shell lg:block" />
            <div className="hidden h-10 w-32 animate-pulse rounded-xl bg-shell lg:block" />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card">
                <div className="aspect-video animate-pulse bg-navy/10" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-shell" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-shell" />
                  <div className="h-3 w-full animate-pulse rounded bg-shell" />
                  <div className="h-9 animate-pulse rounded-full bg-shell" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
