import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Line from "next-auth/providers/line";
import Credentials from "next-auth/providers/credentials";
import type { Provider } from "next-auth/providers";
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
      if (account.provider === "demo") {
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
        const displayName = user.name || (provider === "line" ? "LINE 夥伴" : "Google 夥伴");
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
            bio: "剛加入 Taiwan+1，隨時歡迎一起組隊！",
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

      user.id = dbUser.id;
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.userId && session.user) {
        session.user.id = String(token.userId);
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
