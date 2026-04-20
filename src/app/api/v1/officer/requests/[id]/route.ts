import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Params type
type Params = Promise<{
  id: string;
}>;

// GET - Get single request details
export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params;
    
    // Get request by ID or ticketId
    const requestData = await prisma.request.findFirst({
      where: {
        OR: [
          { id },
          { ticketId: id },
        ],
      },
      include: {
        category: true,
        officer: {
          select: {
            id: true,
            name: true,
          },
        },
        documents: {
          orderBy: {
            createdAt: "desc",
          },
        },
        activityLogs: {
          orderBy: {
            createdAt: "desc",
          },
          include: {
            officer: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
    
    if (!requestData) {
      return NextResponse.json(
        { error: "Request not found" },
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

// PATCH - Update request status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, notes, assignOfficerId, officerId } = body;
    
    // Get current request
    const existingRequest = await prisma.request.findFirst({
      where: {
        OR: [
          { id },
          { ticketId: id },
        ],
      },
    });
    
    if (!existingRequest) {
      return NextResponse.json(
        { error: "Request not found" },
        { status: 404 }
      );
    }
    
    // Build update data
    const updateData: any = {};
    
    if (status) {
      updateData.status = status;
    }
    
    if (notes !== undefined) {
      // Append to existing notes or create new note
      const newNote = `[${new Date().toISOString()}] ${notes}\n\n`;
      updateData.officerNotes = (existingRequest.officerNotes || "") + newNote;
    }
    
    if (assignOfficerId) {
      updateData.officerId = assignOfficerId;
      
      // If assigning to officer, also set status to in_review
      if (!status) {
        updateData.status = "in_review";
      }
    }
    
    if (officerId && !assignOfficerId) {
      // Ensure the officer can only update their assigned requests
      if (existingRequest.officerId && existingRequest.officerId !== officerId) {
        return NextResponse.json(
          { error: "You are not authorized to update this request" },
          { status: 403 }
        );
      }
    }
    
    // Update request
    const updatedRequest = await prisma.request.update({
      where: { id: existingRequest.id },
      data: updateData,
    });
    
    // Create activity log entry
    let action = "REQUEST_UPDATED";
    let description = "Request updated";
    
    if (status) {
      switch (status) {
        case "in_review":
          action = "REVIEW_STARTED";
          description = "Request moved to in review";
          break;
        case "approved":
          action = "REQUEST_APPROVED";
          description = "Request approved";
          break;
        case "rejected":
          action = "REQUEST_REJECTED";
          description = "Request rejected";
          break;
        case "completed":
          action = "REQUEST_COMPLETED";
          description = "Request marked as completed";
          break;
        default:
          action = "STATUS_CHANGED";
          description = `Status changed to ${status}`;
      }
    }
    
    await prisma.activityLog.create({
      data: {
        requestId: existingRequest.id,
        action,
        description: notes ? `${description}: ${notes}` : description,
        officerId: officerId || assignOfficerId,
      },
    });
    
    return NextResponse.json({
      success: true,
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Error updating request:", error);
    return NextResponse.json(
      { error: "Failed to update request" },
      { status: 500 }
    );
  }
}