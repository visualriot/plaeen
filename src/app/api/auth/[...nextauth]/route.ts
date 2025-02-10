// import { handlers } from "@/auth"
// export const { GET, POST } = handlers

import NextAuth from "next-auth";
import { options } from "@/auth.config";

export const runtime = "nodejs";

const handler = NextAuth(options);
export { handler as GET, handler as POST };
