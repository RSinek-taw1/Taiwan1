"use client";

interface SectionDividerProps {
  above?: string;
  below?: string;
  accent?: "neutral" | "orange" | "violet";
}

export function SectionDivider(_props: SectionDividerProps) {
  return (
    <div className="my-7 px-4" role="separator">
      <div className="w-full h-1 bg-stone-300 rounded-full" />
    </div>
  );
}
