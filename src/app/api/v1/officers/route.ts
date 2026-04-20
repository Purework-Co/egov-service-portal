import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET - Get all officers (for supervisor assignment)
export async function GET(request: NextRequest) {
  try {
    const officers = await prisma.officer.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    
    return NextResponse.json(officers);
  } catch (error) {
    console.error("Error fetching officers:", error);
    return NextResponse.json(
      { error: "Failed to fetch officers" },
      { status: 500 }
    );
  }
}