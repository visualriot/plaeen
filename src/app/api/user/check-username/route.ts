import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { validateStringField } from "@/lib/utils/imageValidation";
import {
  rateLimiter,
  getClientIp,
  rateLimitResponse,
} from "@/lib/utils/rateLimit";

const prisma = db;

export async function GET(req: Request) {
  // ✅ SECURITY: Rate limit username checks (10 per minute per IP)
  const clientIp = getClientIp(req);
  const { isLimited, retryAfter } = rateLimiter.check(
    `check-username:${clientIp}`,
    10,
    60
  );

  if (isLimited) {
    return rateLimitResponse(retryAfter);
  }

  const url = new URL(req.url);
  const username = url.searchParams.get("username");

  if (!username) {
    return NextResponse.json(
      { error: "Username parameter is required", code: "MISSING_PARAM" },
      { status: 400 }
    );
  }

  // Validate username format and length
  const validation = validateStringField(username, "Username", 50);
  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.error, code: "VALIDATION_FAILED" },
      { status: 422 }
    );
  }

  try {
    console.log("Checking username uniqueness for:", username);
    const user = await prisma.user.findFirst({
      where: { name: username.trim() },
    });
    const isAvailable = !user;
    return NextResponse.json({ isAvailable }, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error checking username uniqueness:", errorMessage);
    return NextResponse.json(
      {
        error: "Failed to check username availability",
        code: "CHECK_FAILED",
      },
      { status: 500 }
    );
  }
}
