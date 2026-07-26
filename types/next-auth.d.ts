import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    username: string;
    kalCode: string;
  }

  interface Session {
    user: {
      id: string;
      username: string;
      kalCode: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    kalCode: string;
  }
}
