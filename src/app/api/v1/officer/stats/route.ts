import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET - Get officer dashboard stats
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const officerId = searchParams.get("officerId");
    
    if (!officerId) {
      return NextResponse.json(
        { error: "Officer ID is required" },
        { status: 400 }
      );
    }
    
    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get pending count
    const pending = await prisma.request.count({
      where: {
        officerId,
        status: "pending",
      },
    });
    
    // Get in_review count
    const inReview = await prisma.request.count({
      where: {
        officerId,
        status: "in_review",
      },
    });
    
    // Get completed today count
    const completedToday = await prisma.request.count({
      where: {
        officerId,
        status: "completed",
        updatedAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    });
    
    // Get overdue count (past deadline and not completed)
    const now = new Date();
    const overdue = await prisma.request.count({
      where: {
        officerId,
        deadline: {
          lt: now,
        },
        status: {
          in: ["pending", "in_review"],
        },
      },
    });
    
    return NextResponse.json({
      pending,
      inReview,
      completedToday,
      overdue,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}