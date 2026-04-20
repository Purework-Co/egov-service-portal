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

// GET - Get all categories
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 }
      );
    }
    
    const categories = await prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        description: true,
        deadlineDays: true,
        requiredDocuments: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            requests: true,
          },
        },
      },
    });
    
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// POST - Create new category
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { name, description, deadlineDays, requiredDocuments } = body;
    
    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }
    
    // Check if category name already exists
    const existing = await prisma.category.findFirst({
      where: { name },
    });
    
    if (existing) {
      return NextResponse.json(
        { error: "Category name already exists" },
        { status: 400 }
      );
    }
    
    // Create category
    const category = await prisma.category.create({
      data: {
        name,
        description: description || null,
        deadlineDays: deadlineDays || 7,
        requiredDocuments: requiredDocuments || [],
      },
      select: {
        id: true,
        name: true,
        description: true,
        deadlineDays: true,
        requiredDocuments: true,
        isActive: true,
      },
    });
    
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}