import { Skeleton } from "@/components/ui/skeleton";

// Скелетон полиці підручників (поки книги вантажаться): повторює BookSelector — один ряд
export default function BookSelectorSkeleton() {
  return (
    <div
      className="bg-card border-2 border-border p-5 rounded-3xl shadow-xs w-full space-y-3"
      role="status"
      aria-label="Завантажуємо підручники"
    >
      <Skeleton className="h-3 w-56" />
      <div className="flex gap-3 overflow-hidden">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="w-36 sm:w-40 shrink-0 p-3 rounded-2xl border-2 border-slate-100 flex flex-col items-center gap-2"
          >
            {/* Обкладинка */}
            <Skeleton className="w-full aspect-[1/1.414] rounded-xl shrink-0" />
            {/* Назва */}
            <div className="w-full space-y-1.5">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
