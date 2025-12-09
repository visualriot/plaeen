import NextAuth from "next-auth";
import { authOptions } from "@/auth.config";
import { db } from "@/lib/db";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { getUserById } from "@/lib/data/user";
import { assertValidEnvironment } from "@/lib/env";

// ✅ VALIDATION: Ensure all required environment variables are set at startup
assertValidEnvironment();

// pull request test

export const { auth, handlers, signIn, signOut } = NextAuth({
  // TODO decide on session strategy
  adapter: PrismaAdapter(db),
  pages: {
    signIn: "/login",
    error: "/auth-error",
  },
  events: {
    async linkAccount({ user }) {
      await db.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      });
    },
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "credentials") return true;

      const existingUser = await getUserById(user.id as string);
      if (!existingUser?.emailVerified) return false;

      return true;
    },
    async session({ token, session }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      if (token.role && session.user) {
        session.user.role = token.role as "ADMIN" | "USER";
      }
      return session;
    },
    async jwt({ token, user }) {
      // Only update token if user object is provided (during sign-in)
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
  },
  session: { strategy: "jwt" },
  ...authOptions,
});

export { authOptions };
