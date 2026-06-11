import type { CopyMode, LocalizedList, LocalizedText } from "@/lib/client-closing/types";

interface LocalizedTextBlockProps {
  text: LocalizedText;
  mode: CopyMode;
  className?: string;
  zhClassName?: string;
  enClassName?: string;
}

export function LocalizedTextBlock({
  text,
  mode,
  className = "",
  zhClassName = "",
  enClassName = "",
}: LocalizedTextBlockProps) {
  if (mode === "zh") {
    return <span className={className}>{text.zh}</span>;
  }

  if (mode === "en") {
    return <span className={className}>{text.en}</span>;
  }

  return (
    <span className={`grid gap-1 ${className}`}>
      <span className={zhClassName}>{text.zh}</span>
      <span className={enClassName}>{text.en}</span>
    </span>
  );
}

interface LocalizedListBlockProps {
  list: LocalizedList;
  mode: CopyMode;
  className?: string;
  itemClassName?: string;
  itemTestId?: string;
}

export function LocalizedListBlock({
  list,
  mode,
  className = "",
  itemClassName = "",
  itemTestId,
}: LocalizedListBlockProps) {
  const items = mode === "en" ? list.en : list.zh;

  if (mode !== "bilingual") {
    return (
      <ul className={`grid gap-2 ${className}`}>
        {items.map((item) => (
          <li key={item} data-testid={itemTestId} className={itemClassName}>
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className={`grid gap-2 ${className}`}>
      {list.zh.map((item, index) => (
        <div key={item} data-testid={itemTestId} className={`grid gap-2 md:grid-cols-2 ${itemClassName}`}>
          <span>{item}</span>
          <span className="text-slate-500">{list.en[index]}</span>
        </div>
      ))}
    </div>
  );
}
