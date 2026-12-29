// Skeleton screens: gray silhouettes of a page, shown while the real one loads.
// Each copies the layout of the page it stands in for, so nothing jumps when the
// real content fades in. If you change a page's layout, change its skeleton too.
// We don't know how many albums are coming until they're loaded, so the grids
// show enough to fill a screen.
import type { ReactNode } from "react";

/** Wraps a whole skeleton, and tells screen readers the page is loading. */
function SkeletonPage({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div role="status" className="flex flex-1 flex-col">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className={`flex flex-1 flex-col ${className}`}>
        {children}
      </div>
    </div>
  );
}

/** One gray shape. `className` gives its size, and its roundness if it isn't a text line. */
function Shape({ className }: { className: string }) {
  return <div className={`skeleton ${className}`} />;
}

function repeat(count: number, shape: (index: number) => ReactNode) {
  return Array.from({ length: count }, (_, index) => shape(index));
}

/** An album tile like the ones on profiles and in search results. */
function AlbumCard() {
  return (
    <div className="neu-raised flex flex-col gap-3 rounded-lg p-3">
      <Shape className="aspect-square w-full rounded-md" />
      <div className="flex flex-col gap-2 px-1 pb-1">
        <Shape className="h-4 w-4/5" />
        <Shape className="h-3.5 w-1/2" />
      </div>
    </div>
  );
}

export function MyAlbumsSkeleton() {
  return (
    <SkeletonPage className="gap-8">
      <div className="flex flex-col gap-3">
        <Shape className="h-9 w-52 sm:h-14 sm:w-80" />
        <Shape className="h-4 w-24" />
      </div>
      <Shape className="h-7 w-48" />
      <Shape className="h-7 w-32" />
      <div className="flex flex-col gap-3">
        <Shape className="h-7 w-32" />
        <div className="-mx-1.5 grid grid-cols-3 sm:-mx-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
          {repeat(21, (i) => (
            <div key={i} className="flex flex-col gap-2 p-1.5 sm:p-3">
              <Shape className="aspect-square w-full rounded-md" />
              <Shape className="mt-1 h-4 w-4/5" />
              <Shape className="h-4 w-1/2" />
              <Shape className="h-5 w-3/5" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonPage>
  );
}

/** `banner`: the strip saying whose ratings you're viewing. `sidebar`: My Albums down the left on wide screens. */
export function AlbumSkeleton({ banner = false, sidebar = false }: { banner?: boolean; sidebar?: boolean }) {
  return (
    <SkeletonPage className="">
      {banner && <Shape className="h-15 rounded-none" />}
      <div className={`flex flex-1 gap-2 ${sidebar ? "lg:p-2" : ""}`}>
        {sidebar && (
          <div className="hidden w-80 shrink-0 flex-col gap-2 rounded-lg bg-raised/40 p-2 lg:flex">
            <Shape className="mx-2 mt-2 mb-1 h-5 w-24" />
            {repeat(9, (i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <Shape className="size-12 shrink-0" />
                <div className="flex flex-1 flex-col gap-2">
                  <Shape className="h-4 w-3/4" />
                  <Shape className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-col gap-6 px-4 pt-10 pb-6 sm:flex-row sm:items-end sm:px-6 sm:pt-14">
            <Shape className="aspect-square w-60 shrink-0 self-center rounded-md sm:self-auto" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <Shape className="h-4 w-16" />
              <Shape className="h-10 w-4/5 max-w-md sm:h-14" />
              <Shape className="h-4 w-3/5 max-w-xs" />
            </div>
          </div>
          <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
            <div className="mx-auto flex w-full max-w-92 flex-wrap justify-center gap-2">
              {repeat(3, (i) => (
                <Shape key={i} className="h-10 w-[calc(50%-0.25rem)] rounded-full" />
              ))}
            </div>
            <Shape className="h-10 w-52 self-center rounded-full" />
            <div className="flex flex-col">
              {repeat(10, (i) => (
                <div key={i} className="flex items-center gap-3 px-1 py-3 sm:px-3">
                  <Shape className="size-10 shrink-0 rounded-full" />
                  <div className="flex-1">
                    <Shape className="h-5 w-2/3 max-w-60" />
                  </div>
                  <Shape className="h-5 w-[140px] shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SkeletonPage>
  );
}

export function ProfileSkeleton() {
  return (
    <SkeletonPage className="gap-8">
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <Shape className="size-27 rounded-full" />
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Shape className="h-8 w-48" />
          <Shape className="h-4 w-28" />
        </div>
        <Shape className="h-10 w-32 rounded-full sm:ml-auto" />
      </div>
      {repeat(2, (section) => (
        <div key={section} className="flex flex-col gap-4">
          <Shape className="h-4 w-36" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {repeat(4, (i) => (
              <AlbumCard key={i} />
            ))}
          </div>
        </div>
      ))}
    </SkeletonPage>
  );
}

export function SearchSkeleton() {
  return (
    <SkeletonPage className="gap-6">
      <Shape className="h-8 w-64" />
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
        {repeat(12, (i) => (
          <AlbumCard key={i} />
        ))}
      </div>
    </SkeletonPage>
  );
}

export function FriendsSkeleton() {
  return (
    <SkeletonPage className="gap-8">
      <Shape className="h-9 w-40 sm:h-14 sm:w-60" />
      <div className="flex flex-col gap-3">
        <Shape className="h-4 w-44" />
        <Shape className="h-11 w-full rounded-2xl" />
        <Shape className="h-4 w-56" />
      </div>
      <div className="flex flex-col gap-3">
        <Shape className="h-7 w-28" />
        {repeat(4, (i) => (
          <div key={i} className="flex items-center gap-3 rounded-md bg-ink/[0.07] p-3">
            <Shape className="size-12 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Shape className="h-4 w-32" />
              <Shape className="h-4 w-20" />
            </div>
            <Shape className="h-10 w-32 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}

export function StatsSkeleton() {
  return (
    <SkeletonPage className="gap-6">
      <Shape className="h-8 w-20" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {repeat(4, (i) => (
          <div key={i} className="neu-raised flex flex-col gap-2 rounded-lg p-4">
            <Shape className="h-3.5 w-20" />
            <Shape className="h-7 w-16" />
          </div>
        ))}
      </div>
      {repeat(2, (chart) => (
        <div key={chart} className="neu-raised flex flex-col gap-4 rounded-lg p-6">
          <Shape className="h-6 w-48" />
          <div className="flex h-44 items-end gap-2">
            {["h-1/4", "h-2/5", "h-1/3", "h-3/5", "h-1/2", "h-4/5", "h-full", "h-3/4", "h-1/2", "h-2/5"].map((height, i) => (
              <Shape key={i} className={`flex-1 ${height}`} />
            ))}
          </div>
        </div>
      ))}
    </SkeletonPage>
  );
}

export function AccountSkeleton() {
  return (
    <SkeletonPage className="gap-6">
      <div className="flex items-center gap-4">
        <Shape className="size-16 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Shape className="h-7 w-40" />
          <Shape className="h-4 w-48" />
        </div>
      </div>
      {repeat(3, (panel) => (
        <div key={panel} className="neu-raised flex flex-col gap-4 rounded-lg p-6">
          <Shape className="h-6 w-24" />
          <Shape className="h-11 w-full rounded-2xl" />
          <Shape className="h-11 w-full rounded-2xl" />
          <Shape className="h-10 w-32 rounded-full" />
        </div>
      ))}
    </SkeletonPage>
  );
}
