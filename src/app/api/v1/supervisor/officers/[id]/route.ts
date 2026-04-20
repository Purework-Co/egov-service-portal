import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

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

// PATCH - Update officer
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
    const { name, role, isActive, password, resetPassword } = body;
    
    // Check if officer exists
    const existing = await prisma.officer.findUnique({
      where: { id },
    });
    
    if (!existing) {
      return NextResponse.json(
        { error: "Officer not found" },
        { status: 404 }
      );
    }
    
    // Build update data
    const updateData: {
      name?: string;
      role?: "officer" | "supervisor";
      isActive?: boolean;
      password?: string;
    } = {};
    
    if (name !== undefined) {
      updateData.name = name;
    }
    
    if (role !== undefined) {
      updateData.role = role;
    }
    
    if (isActive !== undefined) {
      updateData.isActive = isActive;
    }
    
    if (resetPassword && password) {
      updateData.password = await bcrypt.hash(password, 10);
    }
    
    // Update officer
    const officer = await prisma.officer.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        isActive: true,
      },
    });
    
    return NextResponse.json(officer);
  } catch (error) {
    console.error("Error updating officer:", error);
    return NextResponse.json(
      { error: "Failed to update officer" },
      { status: 500 }
    );
  }
}