import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Line from "next-auth/providers/line";
import Credentials from "next-auth/providers/credentials";
import type { Provider } from "next-auth/providers";
import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { AVATAR_GRADIENTS, TERMS_VERSION } from "@/lib/constants";

function randomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function pickGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

const providers: Provider[] = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    })
  );
}

if (process.env.AUTH_LINE_ID && process.env.AUTH_LINE_SECRET) {
  providers.push(
    Line({
      clientId: process.env.AUTH_LINE_ID,
      clientSecret: process.env.AUTH_LINE_SECRET,
    })
  );
}

if (process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === "true") {
  providers.push(
    Credentials({
      id: "demo",
      name: "Demo Login",
      credentials: {
        providerLabel: { label: "Provider", type: "text" },
        nickname: { label: "Nickname", type: "text" },
        isAnonymous: { label: "Anonymous", type: "text" },
      },
      async authorize(credentials) {
        const providerLabel = String(credentials?.providerLabel || "google");
        const rawNick = String(credentials?.nickname || "").trim();
        const isAnonymous = String(credentials?.isAnonymous || "false") === "true";

        // Allow quick sign-in as a dedicated demo account per providerLabel + nickname
        const cleanNick = rawNick || (providerLabel === "line" ? "LINE 體驗夥伴" : "Google 體驗夥伴");
        const accountId = `demo-${providerLabel}-${Buffer.from(cleanNick).toString("hex").slice(0, 16)}`;

        const existing = await prisma.user.findFirst({
          where: {
            provider: providerLabel,
            providerAccountId: accountId,
          },
        });

        if (existing) {
          const updated = await prisma.user.update({
            where: { id: existing.id },
            data: {
              displayName: cleanNick,
              isAnonymous,
              agreedTermsAt: existing.agreedTermsAt ?? new Date(),
              agreedTermsVersion: TERMS_VERSION,
            },
          });
          return {
            id: updated.id,
            name: updated.displayName,
            email: updated.email,
            image: updated.image,
          };
        }

        const created = await prisma.user.create({
          data: {
            provider: providerLabel,
            providerAccountId: accountId,
            name: cleanNick,
            displayName: cleanNick,
            isAnonymous,
            anonymousCode: randomCode(),
            avatarColor: pickGradient(accountId),
            bio: "剛加入 Taiwan+1，隨時歡迎一起組隊！",
            city: "台北市",
            agreedTermsAt: new Date(),
            agreedTermsVersion: TERMS_VERSION,
          },
        });

        return {
          id: created.id,
          name: created.displayName,
          email: created.email,
          image: created.image,
        };
      },
    })
  );
}

// Lv.1 訪客體驗通行證（全站含正式站皆啟用：免註冊取暱稱即可體驗互動，並可隨時無痛升級正式帳號）
providers.push(
  Credentials({
    id: "guest",
    name: "Guest Pass",
    credentials: {
      nickname: { label: "Nickname", type: "text" },
      guestToken: { label: "GuestToken", type: "text" },
    },
    async authorize(credentials) {
      const rawNick = String(credentials?.nickname || "").trim().slice(0, 20);
      const rawToken = String(credentials?.guestToken || "")
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 48);
      const token = rawToken.length >= 8 ? rawToken : crypto.randomUUID().replace(/-/g, "");
      const accountId = `guest-${token}`;
      const cleanNick = rawNick || `愛狗訪客#${randomCode()}`;

      const existing = await prisma.user.findFirst({
        where: {
          provider: "guest",
          providerAccountId: accountId,
        },
      });

      if (existing) {
        const updated = await prisma.user.update({
          where: { id: existing.id },
          data: {
            displayName: rawNick || existing.displayName,
            name: rawNick || existing.name,
            agreedTermsAt: existing.agreedTermsAt ?? new Date(),
            agreedTermsVersion: TERMS_VERSION,
          },
        });
        return {
          id: updated.id,
          name: updated.displayName,
          email: updated.email,
          image: updated.image,
        };
      }

      const created = await prisma.user.create({
        data: {
          provider: "guest",
          providerAccountId: accountId,
          name: cleanNick,
          displayName: cleanNick,
          isAnonymous: false,
          anonymousCode: randomCode(),
          avatarColor: pickGradient(accountId),
          bio: "🐾 訪客體驗中！歡迎一起守護全台灣毛孩",
          city: "台北市",
          agreedTermsAt: new Date(),
          agreedTermsVersion: TERMS_VERSION,
        },
      });

      return {
        id: created.id,
        name: created.displayName,
        email: created.email,
        image: created.image,
      };
    },
  })
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (!account) return false;
      if (account.provider === "demo" || account.provider === "guest") {
        return true;
      }

      // Google or LINE OAuth: upsert into our Prisma User table
      const provider = account.provider; // "google" | "line"
      const providerAccountId = account.providerAccountId;

      let dbUser = await prisma.user.findUnique({
        where: {
          provider_providerAccountId: {
            provider,
            providerAccountId,
          },
        },
      });

      if (!dbUser && user.email) {
        dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
      }

      if (!dbUser) {
        const displayName = user.name || (provider === "line" ? "LINE 飼主" : "Google 飼主");
        dbUser = await prisma.user.create({
          data: {
            email: user.email || undefined,
            provider,
            providerAccountId,
            name: user.name || displayName,
            displayName,
            image: user.image || undefined,
            anonymousCode: randomCode(),
            avatarColor: pickGradient(providerAccountId),
            bio: "剛加入台灣寵物終身陪伴總站，一起守護毛孩！",
            agreedTermsAt: new Date(),
            agreedTermsVersion: TERMS_VERSION,
          },
        });
      } else {
        dbUser = await prisma.user.update({
          where: { id: dbUser.id },
          data: {
            image: user.image || dbUser.image,
            providerAccountId: dbUser.providerAccountId || providerAccountId,
            agreedTermsAt: dbUser.agreedTermsAt ?? new Date(),
            agreedTermsVersion: TERMS_VERSION,
          },
        });
      }

      // 若先前以 Lv.1 訪客通行證建立過資料，升級正式登入時自動無痛合併
      try {
        const cookieStore = await cookies();
        const guestId = cookieStore.get("pet_upgrade_guest_id")?.value;
        if (guestId && guestId !== dbUser.id) {
          const guestUser = await prisma.user.findUnique({
            where: { id: guestId },
            select: { id: true, provider: true },
          });
          if (guestUser && guestUser.provider === "guest") {
            await Promise.all([
              prisma.pet.updateMany({ where: { ownerId: guestId }, data: { ownerId: dbUser.id } }),
              prisma.petDiaryEntry.updateMany({ where: { authorId: guestId }, data: { authorId: dbUser.id } }),
              prisma.petCareRequest.updateMany({ where: { authorId: guestId }, data: { authorId: dbUser.id } }),
              prisma.petResource.updateMany({ where: { authorId: guestId }, data: { authorId: dbUser.id } }),
              prisma.petMemorial.updateMany({ where: { ownerId: guestId }, data: { ownerId: dbUser.id } }),
              prisma.petMemorialMessage.updateMany({ where: { senderId: guestId }, data: { senderId: dbUser.id } }),
            ]);
          }
          cookieStore.delete("pet_upgrade_guest_id");
        }
      } catch {
        // Never block OAuth sign-in if cookie merge fails
      }

      user.id = dbUser.id;
      return true;
    },
    async jwt({ token, user, account }) {
      if (user?.id) {
        token.userId = user.id;
      }
      if (account?.provider) {
        token.provider = account.provider;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.userId && session.user) {
        session.user.id = String(token.userId);
        (session.user as { provider?: string; isGuest?: boolean }).provider = String(
          token.provider || ""
        );
        (session.user as { provider?: string; isGuest?: boolean }).isGuest =
          token.provider === "guest";
      }
      return session;
    },
  },
});

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  return user;
}
