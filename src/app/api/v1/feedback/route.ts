import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST - Create feedback for a request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { requestId, rating, comment } = body;

    if (!requestId || !rating) {
      return NextResponse.json(
        { error: "Request ID and rating are required" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Check if request exists
    const existingRequest = await prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!existingRequest) {
      return NextResponse.json(
        { error: "Request not found" },
        { status: 404 }
      );
    }

    // Check if feedback already exists
    const existingFeedback = await prisma.feedback.findUnique({
      where: { requestId },
    });

    if (existingFeedback) {
      return NextResponse.json(
        { error: "Feedback already submitted for this request" },
        { status: 409 }
      );
    }

    // Create feedback
    const feedback = await prisma.feedback.create({
      data: {
        requestId,
        rating,
        comment: comment || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        id: feedback.id,
        message: "Feedback submitted successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating feedback:", error);
    return NextResponse.json(
      { error: "Failed to create feedback" },
      { status: 500 }
    );
  }
}