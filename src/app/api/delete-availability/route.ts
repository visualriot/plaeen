import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function DELETE(req: NextRequest) {
  try {
    // You can specify a userId if you only want to delete a user's availability
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    // Delete all availability records for the given user
    await prisma.availability.deleteMany({
      where: { userId },
    });

    console.log(`All availability for user ${userId} has been deleted.`);

    return NextResponse.json({ message: "All availability data deleted" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting all availability:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
