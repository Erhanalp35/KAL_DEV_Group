import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import {
  isGoogleAuthConfigured,
  resolveGoogleUser,
} from "@/lib/auth/google-auth";
import { getPrisma } from "@/lib/prisma";
import { signInSchema } from "@/lib/validation/auth";

const DUMMY_PASSWORD_HASH =
  "$2b$12$rM5Qu.t2zW9Q9vU6TLW98uOaQmP/2QVa4f3h1kR2hS4f6Ck5QwF3K";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/giris",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        const parsedCredentials = signInSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const prisma = getPrisma();
        const user = await prisma.user.findUnique({
          where: { email: parsedCredentials.data.email },
          select: {
            id: true,
            email: true,
            passwordHash: true,
            displayName: true,
            username: true,
            kalCode: true,
            avatarUrl: true,
            accountStatus: true,
            emailVerified: true,
          },
        });

        const passwordMatches = await compare(
          parsedCredentials.data.password,
          user?.passwordHash ?? DUMMY_PASSWORD_HASH,
        );

        if (
          !user ||
          !passwordMatches ||
          !user.emailVerified ||
          user.accountStatus === "SUSPENDED" ||
          user.accountStatus === "DELETED"
        ) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.displayName,
          image: user.avatarUrl,
          username: user.username,
          kalCode: user.kalCode,
        };
      },
    }),
    ...(isGoogleAuthConfigured()
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") return true;

      const googleProfile = profile as
        | { email?: string; email_verified?: boolean }
        | undefined;
      const email = googleProfile?.email ?? user.email;

      if (
        !account.providerAccountId ||
        !email ||
        googleProfile?.email_verified !== true
      ) {
        return false;
      }

      try {
        const databaseUser = await resolveGoogleUser({
          providerAccountId: account.providerAccountId,
          email,
          displayName: user.name?.trim() || email.split("@")[0],
          avatarUrl: user.image ?? null,
        });

        if (
          databaseUser.accountStatus === "SUSPENDED" ||
          databaseUser.accountStatus === "DELETED"
        ) {
          return false;
        }

        user.id = databaseUser.id;
        user.email = databaseUser.email;
        user.name = databaseUser.displayName;
        user.image = databaseUser.avatarUrl;
        user.username = databaseUser.username;
        user.kalCode = databaseUser.kalCode;
        return true;
      } catch {
        console.error("Google ile giriş tamamlanamadı.");
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && token.email) {
        const databaseUser = await getPrisma().user.findUnique({
          where: { email: token.email.toLowerCase() },
          select: {
            id: true,
            username: true,
            kalCode: true,
            displayName: true,
            avatarUrl: true,
          },
        });

        if (databaseUser) {
          token.id = databaseUser.id;
          token.username = databaseUser.username;
          token.kalCode = databaseUser.kalCode;
          token.name = databaseUser.displayName;
          token.picture = databaseUser.avatarUrl;
          return token;
        }
      }

      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.kalCode = user.kalCode;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.username =
          typeof token.username === "string" ? token.username : "";
        session.user.kalCode =
          typeof token.kalCode === "string" ? token.kalCode : "";
      }

      return session;
    },
  },
});
