"use client";

interface SectionDividerProps {
  above?: string;
  below: string;
  accent?: "neutral" | "orange" | "violet";
}

export function SectionDivider({
  above,
  below,
  accent = "neutral",
}: SectionDividerProps) {
  const lineClass =
    accent === "orange"
      ? "border-orange-300"
      : accent === "violet"
      ? "border-violet-300"
      : "border-stone-300";

  const pillBorder =
    accent === "orange"
      ? "border-orange-500"
      : accent === "violet"
      ? "border-violet-600"
      : "border-stone-900";

  const belowColor =
    accent === "orange"
      ? "text-orange-600"
      : accent === "violet"
      ? "text-violet-700"
      : "text-stone-900";

  return (
    <div className="my-7 px-4 select-none" role="separator" aria-label={below}>
      <div className="relative flex items-center justify-center">
        {/* Thick, unmistakable horizontal divider line */}
        <div className={`w-full border-t-2 ${lineClass}`} />

        {/* Centered directional hint pill */}
        <div
          className={`absolute px-3.5 py-1.5 rounded-full bg-white border-2 ${pillBorder} shadow-xs flex items-center gap-2 text-[11px] leading-none whitespace-nowrap`}
        >
          {above && (
            <>
              <span className="text-stone-500 font-bold">↑ {above}</span>
              <span className="text-stone-300 font-black">｜</span>
            </>
          )}
          <span className={`font-black ${belowColor}`}>↓ {below}</span>
        </div>
      </div>
    </div>
  );
}
