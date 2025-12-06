import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { validateStringField } from "@/lib/utils/imageValidation";

const prisma = db;

// Check username uniqueness
export async function GET(req: Request) {
  const url = new URL(req.url);
  const username = url.searchParams.get("username");

  if (!username) {
    return NextResponse.json({ error: "Invalid username" }, { status: 400 });
  }

  // Validate username format and length
  const validation = validateStringField(username, "Username", 50);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    console.log("Checking username uniqueness for:", username);
    const user = await prisma.user.findFirst({
      where: { name: username.trim() },
    });
    const isAvailable = !user;
    return NextResponse.json({ isAvailable }, { status: 200 });
  } catch (error) {
    console.error("Error checking username uniqueness:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
