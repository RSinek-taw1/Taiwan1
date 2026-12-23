import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    google: Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET),
    line: Boolean(process.env.AUTH_LINE_ID && process.env.AUTH_LINE_SECRET),
    demo: process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === "true",
    guest: true,
  });
}
