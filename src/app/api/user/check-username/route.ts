import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

// Check username uniqueness
export async function GET(req: Request) {
  const url = new URL(req.url);
  const username = url.searchParams.get("username");

  if (!username) {
    return NextResponse.json({ error: "Invalid username" }, { status: 400 });
  }

  try {
    console.log("Checking username uniqueness for:", username);
    const user = await prisma.user.findUnique({
      where: { name: username },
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
