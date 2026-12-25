"use client";

interface AvatarProps {
  displayName: string;
  image?: string | null;
  avatarColor?: string;
  isAnonymous?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Avatar({
  displayName,
  image,
  avatarColor = "from-orange-400 to-rose-500",
  isAnonymous = false,
  size = "md",
}: AvatarProps) {
  const sizeClass =
    size === "sm"
      ? "w-14 h-14 text-base"
      : size === "lg"
      ? "w-32 h-32 text-4xl"
      : "w-[72px] h-[72px] text-xl";

  if (isAnonymous) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/icons/pet-station-logo.jpg"
        alt="匿名夥伴"
        title="匿名夥伴"
        className={`${sizeClass} rounded-full object-cover shrink-0 border-2 border-stone-900 bg-white`}
      />
    );
  }

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={displayName}
        className={`${sizeClass} rounded-full object-cover shrink-0 border-2 border-stone-900 bg-white`}
      />
    );
  }

  const initial = displayName.trim().charAt(0).toUpperCase() || "台";
  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${avatarColor} text-white flex items-center justify-center shrink-0 font-bold shadow-sm`}
    >
      {initial}
    </div>
  );
}
