import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Twitch from "next-auth/providers/twitch";
import Discord from "next-auth/providers/discord";
import Credentials from "next-auth/providers/credentials";
import { LoginSchema } from "@/schemas";
import bcrypt from "bcryptjs";
import { getUserByEmail } from "@/lib/data/user";
import { getEnv } from "@/lib/env";

export const authOptions: NextAuthConfig = {
  providers: [
    Google({
      clientId: getEnv("GOOGLE_ID", ""),
      clientSecret: getEnv("GOOGLE_SECRET", ""),
    }),
    Twitch,
    Discord,
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        //* test user code *//
        // const user = {
        //   id: "42",
        //   email: "test@gmail.com",
        //   password: "plaeen2024",
        // };
        // if (
        //   credentials?.email === user.email &&
        //   credentials?.password === user.password
        // ) {
        //   console.log(user);
        //   return user;
        // } else {
        //   return null;
        // }
        //* end of user code *//

        const validatedFields = LoginSchema.safeParse(credentials);
        if (validatedFields.success) {
          const { email, password } = validatedFields.data;

          const user = await getUserByEmail(email);

          if (!user || !user.password) return null;

          const passwordsMatch = await bcrypt.compare(password, user.password);
          if (passwordsMatch) {
            // Ensure the returned user object has the required fields
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role, // Optional, if you use roles
            };
          }
        }
        return null;
      },
    }),
  ],
  // debug: true, // Enable detailed logs
  // pages: {
  //   signIn: "/login",
  // },
};
