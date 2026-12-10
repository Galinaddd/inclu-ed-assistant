import Link from "next/link";

// «← На головну» — угорі й унизу довгих сторінок (політика, новини)
export default function BackHomeLink() {
  return (
    <Link
      href="/"
      className="inline-block text-xs font-black text-slate-500 hover:text-slate-800 transition"
    >
      ← На головну
    </Link>
  );
}
