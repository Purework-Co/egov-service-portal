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

// GET - Get report data with filters
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 }
      );
    }
    
    const searchParams = request.nextUrl.searchParams;
    const dateRange = searchParams.get("dateRange") || "all";
    const status = searchParams.get("status");
    const categoryId = searchParams.get("categoryId");
    const officerId = searchParams.get("officerId");
    const exportData = searchParams.get("export") === "true";
    
    // Build date filter
    let startDate: Date | undefined;
    const now = new Date();
    
    switch (dateRange) {
      case "today":
        startDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case "week":
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - 7);
        startDate = weekStart;
        break;
      case "month":
        const monthStart = new Date(now);
        monthStart.setMonth(monthStart.getMonth() - 1);
        startDate = monthStart;
        break;
      case "custom":
        const customStart = searchParams.get("startDate");
        if (customStart) {
          startDate = new Date(customStart);
        }
        break;
      default:
        // "all" - no date filter
        break;
    }
    
    // Build query filters
    const where: {
      createdAt?: { gte: Date };
      status?: "pending" | "in_review" | "approved" | "rejected" | "completed";
      categoryId?: string;
      officerId?: string;
    } = {};
    
    if (startDate) {
      where.createdAt = {
        gte: startDate,
      };
    }
    
    if (status && status !== "all") {
      where.status = status as "pending" | "in_review" | "approved" | "rejected" | "completed";
    }
    
    if (categoryId && categoryId !== "all") {
      where.categoryId = categoryId;
    }
    
    if (officerId && officerId !== "all") {
      where.officerId = officerId;
    }
    
    // Fetch reports
    const requests = await prisma.request.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        ticketId: true,
        citizenName: true,
        citizenEmail: true,
        citizenPhone: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        deadline: true,
        category: {
          select: {
            name: true,
          },
        },
        officer: {
          select: {
            name: true,
          },
        },
      },
      take: exportData ? undefined : 100, // Limit preview, no limit for export
    });
    
    // Convert to CSV format if exporting
    if (exportData) {
      const csvRows = [
        [
          "Ticket ID",
          "Citizen Name",
          "Email",
          "Phone",
          "Category",
          "Status",
          "Officer",
          "Created At",
          "Updated At",
          "Deadline",
        ].join(","),
        ...requests.map((r) =>
          [
            r.ticketId,
            `"${r.citizenName}"`,
            r.citizenEmail,
            r.citizenPhone,
            r.category.name,
            r.status,
            r.officer?.name || "Unassigned",
            r.createdAt.toISOString(),
            r.updatedAt.toISOString(),
            r.deadline.toISOString(),
          ].join(",")
        ),
      ];
      
      const csv = csvRows.join("\n");
      
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="report-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    }
    
    // Return preview data
    const formattedRequests = requests.map((r) => ({
      id: r.id,
      ticketId: r.ticketId,
      citizenName: r.citizenName,
      citizenEmail: r.citizenEmail,
      citizenPhone: r.citizenPhone,
      categoryName: r.category.name,
      status: r.status,
      officerName: r.officer?.name || "Unassigned",
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      deadline: r.deadline.toISOString(),
    }));
    
    // Get statistics
    const total = await prisma.request.count({ where });
    const completed = await prisma.request.count({
      where: {
        ...where,
        status: "completed",
      },
    });
    const pending = await prisma.request.count({
      where: {
        ...where,
        status: "pending",
      },
    });
    const inReview = await prisma.request.count({
      where: {
        ...where,
        status: "in_review",
      },
    });
    const rejected = await prisma.request.count({
      where: {
        ...where,
        status: "rejected",
      },
    });
    const approved = await prisma.request.count({
      where: {
        ...where,
        status: "approved",
      },
    });
    
    return NextResponse.json({
      stats: {
        total,
        completed,
        pending,
        inReview,
        rejected,
        approved,
      },
      requests: formattedRequests,
    });
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}