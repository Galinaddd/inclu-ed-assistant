import type { PolicySection } from "../_content/types";

const textClass = "text-sm leading-relaxed text-slate-800 text-justify";

// Один розділ політики: заголовок, пункти, підпункти (а, б, в…) без маркерів
export default function PolicySectionBlock({ section }: { section: PolicySection }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-black text-slate-900">{section.title}</h2>

      {section.paragraphs?.map((text) => (
        <p key={text} className={textClass}>
          {text}
        </p>
      ))}

      {section.items && (
        <ul className="space-y-1 pl-5">
          {section.items.map((text) => (
            <li key={text} className={textClass}>
              {text}
            </li>
          ))}
        </ul>
      )}

      {section.after?.map((text) => (
        <p key={text} className={textClass}>
          {text}
        </p>
      ))}
    </section>
  );
}
