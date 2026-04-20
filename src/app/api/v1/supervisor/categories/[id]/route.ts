import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";

interface OfficerPayload {
  sub: string;
  username: string;
  name: string;
  role: "officer" | "supervisor";
  officerId: string;
}

// Verify and decode JWT token
async function verifyToken(token: string): Promise<OfficerPayload | null> {
  try {
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "fallback-secret-change-in-production"
    );
    const { jwtVerify } = await import("jose");
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as OfficerPayload;
  } catch {
    return null;
  }
}

// Get session from cookies
async function getSession(): Promise<OfficerPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;
  
  if (!token) {
    return null;
  }
  
  return verifyToken(token);
}

// PATCH - Update category
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    const body = await request.json();
    const { name, description, deadlineDays, requiredDocuments, isActive } = body;
    
    // Check if category exists
    const existing = await prisma.category.findUnique({
      where: { id },
    });
    
    if (!existing) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    
    // Build update data
    const updateData: {
      name?: string;
      description?: string | null;
      deadlineDays?: number;
      requiredDocuments?: string[];
      isActive?: boolean;
    } = {};
    
    if (name !== undefined) {
      updateData.name = name;
    }
    
    if (description !== undefined) {
      updateData.description = description;
    }
    
    if (deadlineDays !== undefined) {
      updateData.deadlineDays = deadlineDays;
    }
    
    if (requiredDocuments !== undefined) {
      updateData.requiredDocuments = requiredDocuments;
    }
    
    if (isActive !== undefined) {
      updateData.isActive = isActive;
    }
    
    // Update category
    const category = await prisma.category.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        description: true,
        deadlineDays: true,
        requiredDocuments: true,
        isActive: true,
      },
    });
    
    return NextResponse.json(category);
  } catch (error) {
    console.error("Error updating category:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE - Delete category
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    
    // Check if category exists
    const existing = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            requests: true,
          },
        },
      },
    });
    
    if (!existing) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    
    // Check if category has requests
    if (existing._count.requests > 0) {
      return NextResponse.json(
        { error: "Cannot delete category with existing requests" },
        { status: 400 }
      );
    }
    
    // Delete category
    await prisma.category.delete({
      where: { id },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}