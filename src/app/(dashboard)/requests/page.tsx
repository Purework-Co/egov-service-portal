import { cookies } from "next/headers";
import Link from "next/link";
import { JWTPayload } from "jose";
import { 
  Search,
  Filter,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

// Request interface
interface RequestItem {
  id: string;
  ticketId: string;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  categoryName: string;
  status: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
}

// Status options
const statusOptions = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "in_review", label: "In Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "completed", label: "Completed" },
];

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

// URL search params type
type SearchParams = Promise<{
  status?: string;
  category?: string;
  search?: string;
  page?: string;
}>;

export default async function RequestsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const session = await getSession();
  
  if (!session) {
    return null;
  }
  
  // Get filter values from URL
  const statusFilter = searchParams.status || "all";
  const categoryFilter = searchParams.category || "all";
  const searchQuery = searchParams.search || "";
  const currentPage = parseInt(searchParams.page || "1");
  
  // Fetch requests with filters
  const isSupervisor = session.role === "supervisor";
  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams();
      
      if (isSupervisor) {
        // Supervisor: fetch ALL requests
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (categoryFilter !== "all") params.set("category", categoryFilter);
        if (searchQuery) params.set("search", searchQuery);
        params.set("page", currentPage.toString());
        params.set("limit", "20");
        
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/supervisor/requests?${params.toString()}`,
          { cache: "no-store" }
        );
        
        if (!res.ok) {
          return { requests: [], total: 0, pages: 0 };
        }
        
        return res.json();
      } else {
        // Officer: fetch only assigned requests
        params.set("officerId", session.officerId);
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (categoryFilter !== "all") params.set("category", categoryFilter);
        if (searchQuery) params.set("search", searchQuery);
        params.set("page", currentPage.toString());
        params.set("limit", "20");
        
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officer/requests?${params.toString()}`,
          { cache: "no-store" }
        );
        
        if (!res.ok) {
          return { requests: [], total: 0, pages: 0 };
        }
        
        return res.json();
      }
    } catch {
      return { requests: [], total: 0, pages: 0 };
    }
  };
  
  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/categories`,
        { cache: "no-store" }
      );
      
      if (!res.ok) {
        return [];
      }
      
      return res.json();
    } catch {
      return [];
    }
  };
  
const [requestsData, categories] = await Promise.all([
    fetchRequests(),
    fetchCategories(),
  ]);

  const { requests = [], total = 0, pages = 0 } = requestsData;
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Requests
        </h1>
        <p className="text-muted-foreground mt-1">
          {isSupervisor
            ? "Manage and process all citizen requests"
            : "View and process your assigned requests"}
        </p>
      </div>
      
      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-wrap items-end gap-4">
            {/* Status Filter */}
            <div className="w-full sm:w-auto">
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select defaultValue={statusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Category Filter */}
            <div className="w-full sm:w-auto">
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select defaultValue={categoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat: { id: string; name: string }) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Search */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  name="search"
                  placeholder="Search by ticket ID or name..."
                  className="pl-9"
                  defaultValue={searchQuery}
                />
              </div>
            </div>
            
            {/* Submit Button */}
            <Button type="submit">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </form>
        </CardContent>
      </Card>
      
      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Requests ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>Citizen Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No requests found
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((request: RequestItem) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">
                      {request.ticketId}
                    </TableCell>
                    <TableCell>{request.citizenName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {request.citizenEmail}
                    </TableCell>
                    <TableCell>{request.categoryName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(request.status)}>
                        {request.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className={getDeadlineColor(request.deadline)}>
                      {formatDate(request.deadline)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(request.createdAt)}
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
          
          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} of {pages}
              </p>
              <div className="flex items-center gap-2">
                <Link
                  href={
                    currentPage > 1
                      ? `/requests?page=${currentPage - 1}&status=${statusFilter}&category=${categoryFilter}&search=${searchQuery}`
                      : "#"
                  }
                >
                  <Button variant="outline" size="sm" disabled={currentPage <= 1}>
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
                <Link
                  href={
                    currentPage < pages
                      ? `/requests?page=${currentPage + 1}&status=${statusFilter}&category=${categoryFilter}&search=${searchQuery}`
                      : "#"
                  }
                >
                  <Button variant="outline" size="sm" disabled={currentPage >= pages}>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}