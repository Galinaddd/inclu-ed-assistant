import { Skeleton } from "@/components/ui/skeleton";

// Скелетон блоку вибору підручника (поки книги вантажаться)
export default function BookSelectorSkeleton() {
  return (
    <div
      className="bg-card border-2 border-border p-5 rounded-3xl shadow-xs w-full space-y-3"
      role="status"
      aria-label="Завантажуємо підручники"
    >
      <Skeleton className="h-3 w-56" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="p-3 rounded-2xl border-2 border-slate-100 flex items-center gap-4"
          >
            {/* Обкладинка */}
            <Skeleton className="w-12 h-16 rounded-xl shrink-0" />
            {/* Назва, видавництво, рік */}
            <div className="w-full space-y-2">
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-2.5 w-1/2" />
              <Skeleton className="h-2 w-1/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
