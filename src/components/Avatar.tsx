"use client";

import { Ghost } from "lucide-react";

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
      ? "w-7 h-7 text-xs"
      : size === "lg"
      ? "w-16 h-16 text-2xl"
      : "w-9 h-9 text-sm";

  if (isAnonymous) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-stone-200 text-stone-600 flex items-center justify-center shrink-0 font-bold`}
        title="匿名夥伴"
      >
        <Ghost className={size === "lg" ? "w-8 h-8" : size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"} />
      </div>
    );
  }

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={displayName}
        className={`${sizeClass} rounded-full object-cover shrink-0 border border-stone-200`}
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
