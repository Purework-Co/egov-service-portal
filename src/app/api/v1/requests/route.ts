import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

// Helper to generate ticket ID
function generateTicketId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomPart = uuidv4().slice(0, 4).toUpperCase();
  return `TKT-${timestamp}-${randomPart}`;
}

// POST - Create new request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { citizenName, citizenEmail, citizenPhone, categoryId, description } = body;

    // Validate required fields
    if (!citizenName || !citizenEmail || !citizenPhone || !categoryId || !description) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Check if category exists and is active
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Invalid category selected" },
        { status: 400 }
      );
    }

    if (!category.isActive) {
      return NextResponse.json(
        { error: "This service category is currently unavailable" },
        { status: 400 }
      );
    }

    // Check if citizen has active request
    const existingRequest = await prisma.request.findFirst({
      where: {
        citizenEmail: citizenEmail,
        status: {
          in: ["pending", "in_review"],
        },
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        {
          error: "You already have an active request. Please wait for it to be processed before submitting a new one.",
          existingTicketId: existingRequest.ticketId,
        },
        { status: 409 }
      );
    }

    // Generate ticket ID and deadline
    const ticketId = generateTicketId();
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + category.deadlineDays);

    // Create the request
    const newRequest = await prisma.request.create({
      data: {
        ticketId,
        citizenName,
        citizenEmail,
        citizenPhone,
        categoryId,
        description,
        deadline,
        status: "pending",
      },
      include: {
        category: true,
      },
    });

    // Create initial activity log
    await prisma.activityLog.create({
      data: {
        requestId: newRequest.id,
        action: "REQUEST_SUBMITTED",
        description: "Request submitted by citizen",
      },
    });

    return NextResponse.json(
      {
        success: true,
        ticketId: newRequest.ticketId,
        request: newRequest,
        message: "Request submitted successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating request:", error);
    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}