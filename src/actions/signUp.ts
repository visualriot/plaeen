"use server";
import { SignUpSchema } from "@/schemas";
import * as z from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getUserByEmail } from "@/lib/data/user";
import { sendVerificationEmail } from "@/lib/mail";
import { generateVerificationToken } from "@/lib/tokens";

// Generate a unique temporary username
const generateTemporaryUsername = async (): Promise<string> => {
  let username: string;
  let isUnique = false;

  while (!isUnique) {
    // Generate username like "Player_a1b2c3"
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    username = `Player_${randomId}`;

    // Check if username already exists
    const existingUser = await db.user.findFirst({
      where: { name: username },
    });

    isUnique = !existingUser;
  }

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
