import { cookies } from "next/headers";
import Link from "next/link";
import { JWTPayload } from "jose";
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  FileText, 
  ArrowRight,
  Filter,
  Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// JWT payload interface
interface OfficerPayload {
  sub: string;
  username: string;
  name: string;
  role: "officer" | "supervisor";
  officerId: string;
  iat?: number;
  exp?: number;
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

// Stats interface
interface DashboardStats {
  pending: number;
  inReview: number;
  completedToday: number;
  overdue: number;
}

// Request interface
interface RequestItem {
  id: string;
  ticketId: string;
  citizenName: string;
  categoryName: string;
  status: string;
  deadline: string;
  createdAt: string;
}

// Fetch dashboard stats from API
async function getDashboardStats(officerId: string): Promise<DashboardStats> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officer/stats?officerId=${officerId}`,
      {
        cache: "no-store",
      }
    );
    
    if (!res.ok) {
      return { pending: 0, inReview: 0, completedToday: 0, overdue: 0 };
    }
    
    return res.json();
  } catch {
    return { pending: 0, inReview: 0, completedToday: 0, overdue: 0 };
  }
}

// Fetch assigned requests (for officers)
async function getAssignedRequests(officerId: string): Promise<RequestItem[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officer/requests?officerId=${officerId}&limit=10`,
      {
        cache: "no-store",
      }
    );
    
    if (!res.ok) {
      return [];
    }
    
    const data = await res.json();
    return data.requests || [];
  } catch {
    return [];
  }
}

// Fetch ALL requests (for supervisors)
async function getAllRequests(): Promise<RequestItem[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/supervisor/requests?limit=10`,
      {
        cache: "no-store",
      }
    );
    
    if (!res.ok) {
      return [];
    }
    
    const data = await res.json();
    return data.requests || [];
  } catch {
    return [];
  }
}

// Fetch supervisor dashboard stats
async function getSupervisorStats(): Promise<{
  totalRequests: number;
  pending: number;
  overdue: number;
}> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/supervisor/stats`,
      {
        cache: "no-store",
      }
    );
    
    if (!res.ok) {
      return { totalRequests: 0, pending: 0, overdue: 0 };
    }
    
    const data = await res.json();
    return {
      totalRequests: data.totalRequests || 0,
      pending: data.pending || 0,
      overdue: data.overdue || 0,
    };
  } catch {
    return { totalRequests: 0, pending: 0, overdue: 0 };
  }
}

// Status badge variant helper
function getStatusBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" | "warning" {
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

// Calculate deadline color based on time remaining
function getDeadlineColor(deadline: string): string {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffTime = deadlineDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return "text-red-600 dark:text-red-400";
  } else if (diffDays <= 3) {
    return "text-yellow-600 dark:text-yellow-400";
  }
  return "text-gray-600 dark:text-gray-400";
}

// Format date helper
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function OfficerDashboard() {
  const session = await getSession();
  
  if (!session) {
    return null;
  }
  
  const isSupervisor = session.role === "supervisor";
  
  // Different stats/requests based on role
  let stats: { pending: number; inReview: number; completedToday: number; overdue: number };
  if (isSupervisor) {
    const supervisorStats = await getSupervisorStats();
    stats = {
      pending: supervisorStats.pending,
      inReview: 0,
      completedToday: 0,
      overdue: supervisorStats.overdue,
    };
  } else {
    stats = await getDashboardStats(session.officerId);
  }
  const requests = isSupervisor 
    ? await getAllRequests() 
    : await getAssignedRequests(session.officerId);
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {session.name.split(" ")[0]}!
        </h1>
        <p className="text-muted-foreground mt-1">
          {isSupervisor
            ? "Here's an overview of all requests in the system"
            : "Here's an overview of your assigned requests"}
        </p>
      </div>
      
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Requests
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {stats.pending}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting review
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Review
            </CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {stats.inReview}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Being processed
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed Today
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.completedToday}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Processed today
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
              {stats.overdue}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Needs attention
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Assigned Requests Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Assigned Requests</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {isSupervisor
                ? "Requests assigned to officers"
                : "Requests assigned to you"}
            </p>
          </div>
          <Link href="/requests">
            <Button variant="outline" size="sm">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {/* Quick filters */}
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by ticket ID or citizen name..."
                className="pl-9"
              />
            </div>
          </div>
          
          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>Citizen Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No requests found
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">
                      {request.ticketId}
                    </TableCell>
                    <TableCell>{request.citizenName}</TableCell>
                    <TableCell>{request.categoryName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(request.status)}>
                        {request.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className={getDeadlineColor(request.deadline)}>
                      {formatDate(request.deadline)}
                    </TableCell>
                    <TableCell>
                      <Link href={`/requests/${request.id}`}>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}