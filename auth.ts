import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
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
  ],
  callbacks: {
    jwt({ token, user }) {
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
