"use server";
import { SignUpSchema } from "@/schemas";
import * as z from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getUserByEmail } from "@/lib/data/user";
import { sendVerificationEmail } from "@/lib/mail";
import { generateVerificationToken } from "@/lib/tokens";
import { randomBytes } from "crypto";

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
