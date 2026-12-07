interface ChapterLabelProps {
  chapter: string;
  annotation?: string;
  className?: string;
}

export function ChapterLabel({ chapter, annotation, className = '' }: ChapterLabelProps) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-4 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="inline-block h-px w-6 bg-[#C7CBD0]/50" aria-hidden="true" />
        <span className="tech-label text-[#C7CBD0]">{chapter}</span>
      </div>
      {annotation && <span className="tech-label text-[#A3A5A8]/80">{annotation}</span>}
    </div>
  );
}
