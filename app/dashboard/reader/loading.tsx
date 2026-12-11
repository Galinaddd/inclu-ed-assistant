import { Skeleton } from "@/components/ui/skeleton";

// Показується одразу після кліку по темі, поки сервер готує читалку.
// Next.js також заздалегідь вантажить цю заготовку для посилань на екрані,
// тож «Наступна тема» реагує миттєво. Розмітка повторює page.tsx.
export default function ReaderLoading() {
  return (
    <main
      className="max-w-3xl mx-auto px-4 md:px-6 py-6 w-full space-y-6"
      role="status"
      aria-label="Відкриваємо тему підручника"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-11 w-32 rounded-xl" />
        <Skeleton className="h-8 w-52 rounded-xl" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton className="w-14 h-20 rounded-xl shrink-0" />
        <div className="w-full space-y-2">
          <Skeleton className="h-2.5 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <Skeleton className="w-full aspect-[210/297] rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
    </main>
  );
}
