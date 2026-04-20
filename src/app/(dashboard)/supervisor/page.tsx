import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  FolderOpen,
  Users,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

// Fetch supervisor stats
async function getSupervisorStats() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    const headers: Record<string, string> = {};
    if (token) {
      headers["Cookie"] = `auth-token=${token}`;
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/supervisor/stats`,
      {
        cache: "no-store",
        headers,
      },
    );

    if (!res.ok) {
      console.error("Stats API error:", res.status, await res.text());
      return null;
    }

    return res.json();
  } catch (error) {
    console.error("Error fetching supervisor stats:", error);
    return null;
  }
}

// Format date helper
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Status badge variant helper
function getStatusBadgeVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" | "warning" {
  switch (status) {
    case "pending":
      return "warning";
    case "in_review":
      return "secondary";
    case "approved":
      return "default";
    case "rejected":
      return "destructive";
    case "completed":
      return "outline";
    default:
      return "secondary";
  }
}

export default async function SupervisorDashboard() {
  const session = await getSession();

  // Redirect if not authenticated or not supervisor
  if (!session) {
    redirect("/login");
  }

  if (session.role !== "supervisor") {
    redirect("/");
  }

  const stats = await getSupervisorStats();

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Supervisor Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Overview of all requests and officer performance
        </p>
      </div>

      {/* Statistical Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Requests
            </CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {stats?.totalRequests || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Requests This Month
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {stats?.requestsThisMonth || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">New requests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {stats?.pending || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overdue
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">
              {stats?.overdue || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Needs attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Requests by Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Requests by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "Pending", key: "pending", color: "bg-yellow-500" },
                { label: "In Review", key: "in_review", color: "bg-blue-500" },
                { label: "Approved", key: "approved", color: "bg-green-500" },
                { label: "Rejected", key: "rejected", color: "bg-red-500" },
                { label: "Completed", key: "completed", color: "bg-gray-500" },
              ].map((item) => {
                const count = stats?.byStatus?.[item.key] || 0;
                const total = stats?.totalRequests || 1;
                const percentage = Math.round((count / total) * 100);

                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="font-medium">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Requests by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Requests by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.byCategory?.length > 0 ? (
                stats.byCategory
                  .sort(
                    (a: { count: number }, b: { count: number }) =>
                      b.count - a.count,
                  )
                  .slice(0, 5)
                  .map(
                    (
                      category: { name: string; count: number },
                      index: number,
                    ) => {
                      const total = stats?.totalRequests || 1;
                      const percentage = Math.round(
                        (category.count / total) * 100,
                      );
                      const colors = [
                        "bg-blue-500",
                        "bg-green-500",
                        "bg-yellow-500",
                        "bg-purple-500",
                        "bg-pink-500",
                      ];

                      return (
                        <div key={category.name} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                              {category.name}
                            </span>
                            <span className="font-medium">
                              {category.count} ({percentage}%)
                            </span>
                          </div>
                          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${colors[index % colors.length]} rounded-full`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    },
                  )
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No requests yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Officers */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Top Performing Officers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Officer Name</TableHead>
                <TableHead>Tasks Assigned</TableHead>
                <TableHead>Tasks Completed</TableHead>
                <TableHead>Completion Rate</TableHead>
                <TableHead>Avg Processing Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats?.topOfficers?.length > 0 ? (
                stats.topOfficers.map(
                  (officer: {
                    id: string;
                    name: string;
                    tasksAssigned: number;
                    tasksCompleted: number;
                    completionRate: number;
                    avgProcessingTime: number;
                  }) => (
                    <TableRow key={officer.id}>
                      <TableCell className="font-medium">
                        {officer.name}
                      </TableCell>
                      <TableCell>{officer.tasksAssigned}</TableCell>
                      <TableCell>{officer.tasksCompleted}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            officer.completionRate >= 70
                              ? "default"
                              : "secondary"
                          }
                        >
                          {officer.completionRate}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {officer.avgProcessingTime > 0
                          ? `${officer.avgProcessingTime} days`
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ),
                )
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No officers found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentActivities?.length > 0 ? (
              stats.recentActivities.map(
                (activity: {
                  id: string;
                  action: string;
                  description: string;
                  createdAt: string;
                  officer: { name: string } | null;
                }) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.officer?.name || "System"} -{" "}
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>
                  </div>
                ),
              )
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No recent activities
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
