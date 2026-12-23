import type { Metadata } from "next";
import { BRAND } from "@/lib/petConstants";

export const metadata: Metadata = {
  title: `站長${BRAND.directorName}專頁`,
  description: `認識${BRAND.name}站長${BRAND.directorName}，私信建議或合作公益義賣。`,
};

export default function CreatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
