"use client";

import { useEffect, useState } from "react";
import { 
  BarChart3, 
  Download,
  Search,
  Calendar,
  Filter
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReportRequest {
  id: string;
  ticketId: string;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  categoryName: string;
  status: string;
  officerName: string;
  createdAt: string;
  updatedAt: string;
  deadline: string;
}

interface ReportStats {
  total: number;
  completed: number;
  pending: number;
  inReview: number;
  rejected: number;
  approved: number;
}

interface Category {
  id: string;
  name: string;
  isActive: boolean;
}

interface Officer {
  id: string;
  name: string;
}

interface ReportData {
  stats: ReportStats;
  requests: ReportRequest[];
}

interface OfficerPayload {
  sub: string;
  username: string;
  name: string;
  role: "officer" | "supervisor";
  officerId: string;
}

interface ReportsClientProps {
  session: OfficerPayload;
}

export function ReportsClient({ session }: ReportsClientProps) {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Filter states
  const [dateRange, setDateRange] = useState("all");
  const [status, setStatus] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [officerId, setOfficerId] = useState("all");
  const [startDate, setStartDate] = useState("");
  
  // Fetch categories and officers on mount
  useEffect(() => {
    fetchFilters();
    fetchReportData();
  }, []);
  
  // Fetch categories and officers for filters
  async function fetchFilters() {
    try {
      const [categoriesRes, officersRes] = await Promise.all([
        fetch("/api/v1/categories"),
        fetch("/api/v1/supervisor/officers"),
      ]);
      
      if (categoriesRes.ok) {
        const cats = await categoriesRes.json();
        setCategories(cats.filter((c: Category) => c.isActive));
      }
      
      if (officersRes.ok) {
        const offs = await officersRes.json();
        setOfficers(offs);
      }
    } catch (err) {
      console.error("Failed to fetch filters:", err);
    }
  }
  
  // Fetch report data
  async function fetchReportData() {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      params.set("dateRange", dateRange);
      if (status !== "all") params.set("status", status);
      if (categoryId !== "all") params.set("categoryId", categoryId);
      if (officerId !== "all") params.set("officerId", officerId);
      if (dateRange === "custom" && startDate) params.set("startDate", startDate);
      
      const res = await fetch(`/api/v1/supervisor/reports?${params.toString()}`);
      
      if (!res.ok) {
        throw new Error("Failed to fetch reports");
      }
      
      const data = await res.json();
      setReportData(data);
    } catch (err) {
      setError("Failed to load reports");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }
  
  // Export to CSV
  async function exportToCSV() {
    try {
      const params = new URLSearchParams();
      params.set("dateRange", dateRange);
      params.set("export", "true");
      if (status !== "all") params.set("status", status);
      if (categoryId !== "all") params.set("categoryId", categoryId);
      if (officerId !== "all") params.set("officerId", officerId);
      if (dateRange === "custom" && startDate) params.set("startDate", startDate);
      
      const res = await fetch(`/api/v1/supervisor/reports?${params.toString()}`);
      
      if (!res.ok) {
        throw new Error("Failed to export");
      }
      
      // Create download
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError("Failed to export");
      console.error(err);
    }
  }
  
  // Apply filters
  function applyFilters() {
    fetchReportData();
  }
  
  // Format date
  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  
  // Get status badge variant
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
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Reports
          </h1>
          <p className="text-muted-foreground mt-1">
            View and export request reports with filters
          </p>
        </div>
        <Button onClick={exportToCSV}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>
      
      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-medium">Date Range</label>
              <Select value={dateRange} onValueChange={(val) => setDateRange(val || "all")}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {dateRange === "custom" && (
              <div>
                <label className="text-sm font-medium">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1"
                />
              </div>
            )}
            
            <div>
              <label className="text-sm font-medium">Status</label>
              <Select value={status} onValueChange={(val) => setStatus(val || "all")}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_review">In Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Category</label>
              <Select value={categoryId} onValueChange={(val) => setCategoryId(val || "all")}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Officer</label>
              <Select value={officerId} onValueChange={(val) => setOfficerId(val || "all")}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Officers</SelectItem>
                  {officers.map((off) => (
                    <SelectItem key={off.id} value={off.id}>
                      {off.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end mt-4">
            <Button onClick={applyFilters}>
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reportData?.stats?.total || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {reportData?.stats?.pending || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {reportData?.stats?.inReview || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Approved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {reportData?.stats?.approved || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rejected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {reportData?.stats?.rejected || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {reportData?.stats?.completed || 0}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Preview Table */}
      <Card>
        <CardHeader>
          <CardTitle>Preview (Top 100)</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading...
            </div>
          ) : reportData?.requests?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No requests found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket ID</TableHead>
                  <TableHead>Citizen Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Officer</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead>Deadline</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData?.requests?.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.ticketId}</TableCell>
                    <TableCell>{request.citizenName}</TableCell>
                    <TableCell>{request.categoryName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(request.status)}>
                        {request.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>{request.officerName}</TableCell>
                    <TableCell>{formatDate(request.createdAt)}</TableCell>
                    <TableCell>{formatDate(request.updatedAt)}</TableCell>
                    <TableCell>{formatDate(request.deadline)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}