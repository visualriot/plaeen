"use server";
import { SignUpSchema } from "@/schemas";
import * as z from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getUserByEmail } from "@/lib/data/user";
import { sendVerificationEmail } from "@/lib/mail";
import { generateVerificationToken } from "@/lib/tokens";
import { randomBytes } from "crypto";
import { rateLimiter } from "@/lib/utils/rateLimit";
import { headers } from "next/headers";

// ✅ FIXED: Generate a unique temporary username (deterministic, no loop)
const generateTemporaryUsername = async (): Promise<string> => {
  // Use crypto random bytes for guaranteed uniqueness with very high probability
  // Format: Player_XXXXXX (where X is random)
  const randomBytes_ = randomBytes(4).toString("hex").toUpperCase();
  const username = `Player_${randomBytes_}`;

  return username;
};

export const signUp = async (values: z.infer<typeof SignUpSchema>) => {
  const validatedFields = SignUpSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { email, password } = validatedFields.data;

  // ✅ SECURITY: Rate limit signup attempts (3 per minute per IP)
  const headersList = await headers();
  const clientIp =
    headersList.get("x-forwarded-for")?.split(",")[0].trim() ||
    headersList.get("x-real-ip") ||
    "unknown";
  const { isLimited, retryAfter } = rateLimiter.check(
    `signup:${clientIp}`,
    3,
    60
  );

  if (isLimited) {
    return {
      error: `Too many signup attempts. Please try again in ${retryAfter} seconds.`,
    };
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    return { error: "Email already in use!" };
  }

  // Generate a temporary username
  const temporaryUsername = await generateTemporaryUsername();

  await db.user.create({
    data: {
      email,
      password: hashedPassword,
      name: temporaryUsername, // Set temporary username
    },
  });

  const verificationToken = await generateVerificationToken(email);
  await sendVerificationEmail(verificationToken.email, verificationToken.token);

  return { success: "Registered successfully! Verification email sent." };
};
