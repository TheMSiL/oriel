import { cn } from '@/lib/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-[var(--radius-sm)]', className)} aria-hidden />;
}

/** Скелетон картки ЖК — повторює геометрію `ProjectCard`, тому CLS не виникає. */
export function ProjectCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col gap-5', className)}>
      <Skeleton className="aspect-[4/5] w-full" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-3/5" />
        <Skeleton className="h-4 w-4/5" />
        <div className="mt-2 flex gap-6">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
    </div>
  );
}

/** Скелетон картки квартири. */
export function ApartmentCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="aspect-square w-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-8 w-36" />
    </div>
  );
}

/** Скелетон каталогу: сітка карток + смуга фільтрів. */
export function ApartmentCatalogSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-11 w-40" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <ApartmentCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/** Скелетон сторінки квартири. */
export function ApartmentPageSkeleton() {
  return (
    <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="flex flex-col gap-6">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="aspect-square w-full" />
        <div className="flex gap-3">
          <Skeleton className="h-20 w-20" />
          <Skeleton className="h-20 w-20" />
          <Skeleton className="h-20 w-20" />
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-14 w-1/2" />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  );
}

/** Скелетон карти — з тим самим співвідношенням, що й реальна карта. */
export function MapSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden bg-[var(--color-gray-light)]',
        className,
      )}
    >
      <div className="skeleton absolute inset-0" />
      <span className="eyebrow relative z-10">Карта завантажується</span>
    </div>
  );
}

/** Скелетон блоку ходу будівництва. */
export function ConstructionSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-24" />
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="mt-4 flex flex-col gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex flex-col gap-2">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-1.5 w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/3] w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Скелетон галереї. */
export function GallerySkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 9 }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn('w-full', index % 5 === 0 ? 'aspect-[4/5]' : 'aspect-[4/3]')}
        />
      ))}
    </div>
  );
}
