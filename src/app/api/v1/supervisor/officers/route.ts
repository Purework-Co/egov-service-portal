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

// GET - Get all officers
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 }
      );
    }
    
    const officers = await prisma.officer.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            requests: true,
          },
        },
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

// POST - Create new officer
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
    const { username, password, name, role } = body;
    
    // Validate required fields
    if (!username || !password || !name) {
      return NextResponse.json(
        { error: "Username, password, and name are required" },
        { status: 400 }
      );
    }
    
    // Check if username already exists
    const existing = await prisma.officer.findUnique({
      where: { username },
    });
    
    if (existing) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 400 }
      );
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create officer
    const officer = await prisma.officer.create({
      data: {
        username,
        password: hashedPassword,
        name,
        role: role || "officer",
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        isActive: true,
      },
    });
    
    return NextResponse.json(officer, { status: 201 });
  } catch (error) {
    console.error("Error creating officer:", error);
    return NextResponse.json(
      { error: "Failed to create officer" },
      { status: 500 }
    );
  }
}