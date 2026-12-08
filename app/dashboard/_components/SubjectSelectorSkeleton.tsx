import { Skeleton } from "@/components/ui/skeleton";

// Ширини «кнопок» різні, щоб заглушка виглядала як справжній список предметів
const PILL_WIDTHS = ["w-24", "w-32", "w-20", "w-28", "w-36", "w-24"];

// Приблизна кількість предметів у класі: чим ближче скелетон до
// реальної висоти списку, тим менше сторінка «стрибає»
function estimateSubjectCount(schoolClass: number | null) {
  if (!schoolClass || schoolClass <= 4) return 8;
  if (schoolClass <= 9) return 14;
  return 18;
}

// Скелетон блоку вибору предмета (поки предмети вантажаться)
export default function SubjectSelectorSkeleton({
  schoolClass = null,
}: {
  schoolClass?: number | null;
}) {
  const count = estimateSubjectCount(schoolClass);

  return (
    <div
      className="bg-card border-2 border-border p-5 rounded-3xl shadow-xs w-full space-y-3"
      role="status"
      aria-label="Завантажуємо предмети"
    >
      <Skeleton className="h-3 w-48" />
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <Skeleton
            key={i}
            className={`h-9 rounded-xl ${PILL_WIDTHS[i % PILL_WIDTHS.length]}`}
          />
        ))}
      </div>
    </div>
  );
}
