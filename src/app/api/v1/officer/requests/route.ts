import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET - Get officer's assigned requests
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const officerId = searchParams.get("officerId");
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    
    if (!officerId) {
      return NextResponse.json(
        { error: "Officer ID is required" },
        { status: 400 }
      );
    }
    
    // Build where clause
    const whereClause: any = {
      officerId: officerId,
    };
    
    if (status && status !== "all") {
      whereClause.status = status;
    }
    
    if (category && category !== "all") {
      whereClause.categoryId = category;
    }
    
    if (search) {
      whereClause.OR = [
        { ticketId: { contains: search, mode: "insensitive" } },
        { citizenName: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Get total count
    const total = await prisma.request.count({
      where: whereClause,
    });
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get requests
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
    console.error("Error fetching requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}