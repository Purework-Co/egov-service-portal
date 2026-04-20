import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET - Track request by ticket ID and email
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ticketId = searchParams.get("ticketId");
    const email = searchParams.get("email");

    if (!ticketId || !email) {
      return NextResponse.json(
        { error: "Ticket ID and email are required" },
        { status: 400 }
      );
    }

    const requestData = await prisma.request.findFirst({
      where: {
        ticketId: ticketId,
        citizenEmail: email,
      },
      include: {
        category: true,
        documents: true,
        feedback: true,
        activityLogs: {
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    if (!requestData) {
      return NextResponse.json(
        { error: "Request not found. Please check your ticket ID and email." },
        { status: 404 }
      );
    }

    return NextResponse.json(requestData);
  } catch (error) {
    console.error("Error fetching request:", error);
    return NextResponse.json(
      { error: "Failed to fetch request" },
      { status: 500 }
    );
  }
}