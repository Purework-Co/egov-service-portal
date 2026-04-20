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

// GET - Get supervisor statistics
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || session.role !== "supervisor") {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 401 },
      );
    }

    // Total requests (all time)
    const totalRequests = await prisma.request.count();

    // Requests this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const requestsThisMonth = await prisma.request.count({
      where: {
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    // Pending (overall)
    const pending = await prisma.request.count({
      where: {
        status: "pending",
      },
    });

    // Overdue (overall)
    const now = new Date();
    const overdue = await prisma.request.count({
      where: {
        deadline: {
          lt: now,
        },
        status: {
          not: "completed",
        },
      },
    });

    // Requests by status
    const statusCounts = await prisma.request.groupBy({
      by: ["status"],
      _count: true,
    });

    const statusMap: Record<string, number> = {
      pending: 0,
      in_review: 0,
      approved: 0,
      rejected: 0,
      completed: 0,
    };

    statusCounts.forEach((item) => {
      statusMap[item.status] = item._count;
    });

    // Requests by category
    const categoryCounts = await prisma.request.groupBy({
      by: ["categoryId"],
      _count: true,
    });

    const categories = await prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
    });

    const categoryMap: Array<{ id: string; name: string; count: number }> = [];

    categories.forEach((cat) => {
      const found = categoryCounts.find((c) => c.categoryId === cat.id);
      categoryMap.push({
        id: cat.id,
        name: cat.name,
        count: found?._count || 0,
      });
    });

    // Top performing officers
    const officersWithStats = await prisma.officer.findMany({
      where: {
        role: "officer",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            requests: true,
          },
        },
      },
    });

    const officersWithCompletion = await Promise.all(
      officersWithStats.map(async (officer) => {
        const assigned = await prisma.request.count({
          where: {
            officerId: officer.id,
          },
        });

        const completed = await prisma.request.count({
          where: {
            officerId: officer.id,
            status: "completed",
          },
        });

        // Calculate average processing time
        const completedRequests = await prisma.request.findMany({
          where: {
            officerId: officer.id,
            status: "completed",
          },
          select: {
            createdAt: true,
            updatedAt: true,
          },
        });

        let avgProcessingTime = 0;

        if (completedRequests.length > 0) {
          const totalTime = completedRequests.reduce((sum, req) => {
            const diff = req.updatedAt.getTime() - req.createdAt.getTime();
            return sum + diff;
          }, 0);

          avgProcessingTime = Math.round(
            totalTime / completedRequests.length / (1000 * 60 * 60 * 24),
          ); // Convert to days
        }

        return {
          id: officer.id,
          name: officer.name,
          tasksAssigned: assigned,
          tasksCompleted: completed,
          completionRate:
            assigned > 0 ? Math.round((completed / assigned) * 100) : 0,
          avgProcessingTime: avgProcessingTime,
        };
      }),
    );

    // Sort by completion rate and return top 5
    const topOfficers = officersWithCompletion
      .sort((a, b) => b.completionRate - a.completionRate)
      .slice(0, 5);

    // Recent activities
    const recentActivities = await prisma.activityLog.findMany({
      take: 10,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        action: true,
        description: true,
        createdAt: true,
        officer: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      totalRequests,
      requestsThisMonth,
      pending,
      overdue,
      byStatus: statusMap,
      byCategory: categoryMap,
      topOfficers,
      recentActivities,
    });
  } catch (error) {
    console.error("Error fetching supervisor stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 },
    );
  }
}
