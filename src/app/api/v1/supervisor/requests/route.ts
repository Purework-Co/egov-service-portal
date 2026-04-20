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
      process.env.JWT_SECRET || "fallback-secret-change-in-production",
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

// GET - Get ALL requests for supervisor view
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const officer = searchParams.get("officer");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    // Build where clause - ALL requests (no officerId filter for supervisor)
    const whereClause: any = {};

    if (status && status !== "all") {
      whereClause.status = status;
    }

    if (category && category !== "all") {
      whereClause.categoryId = category;
    }

    if (officer && officer !== "all") {
      whereClause.officerId = officer;
    }

    if (search) {
      whereClause.OR = [
        { ticketId: { contains: search, mode: "insensitive" } },
        { citizenName: { contains: search, mode: "insensitive" } },
        { citizenEmail: { contains: search, mode: "insensitive" } },
      ];
    }

    // Get total count
    const total = await prisma.request.count({
      where: whereClause,
    });

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get ALL requests (no filter by officerId)
    const requests = await prisma.request.findMany({
      where: whereClause,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        officer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    });

    // Transform response
    const transformedRequests = requests.map((req) => ({
      id: req.id,
      ticketId: req.ticketId,
      citizenName: req.citizenName,
      citizenEmail: req.citizenEmail,
      citizenPhone: req.citizenPhone,
      categoryName: req.category.name,
      description: req.description,
      status: req.status,
      deadline: req.deadline.toISOString(),
      createdAt: req.createdAt.toISOString(),
      updatedAt: req.updatedAt.toISOString(),
      officerNotes: req.officerNotes,
      assignedOfficer: req.officer,
    }));

    return NextResponse.json({
      requests: transformedRequests,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Error fetching supervisor requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 },
    );
  }
}