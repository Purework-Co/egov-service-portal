import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { JWTPayload } from "jose";
import { 
  ArrowLeft,
  FileText,
  User,
  Calendar,
  Clock,
  Download,
  CheckCircle,
  XCircle,
  AlertCircle,
  Send,
  UserPlus
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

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

// Request detail interface
interface RequestDetail {
  id: string;
  ticketId: string;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  categoryName: string;
  description: string;
  status: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
  officerNotes: string | null;
  documents: {
    id: string;
    fileName: string;
    filePath: string;
    fileType: string;
    createdAt: string;
  }[];
  activityLogs: {
    id: string;
    action: string;
    description: string;
    createdAt: string;
  }[];
  assignedOfficer: {
    id: string;
    name: string;
  } | null;
}

// Officer interface for supervisor selection
interface OfficerListItem {
  id: string;
  name: string;
  username: string;
}

// Fetch request details
async function getRequestById(requestId: string, officerId: string): Promise<RequestDetail | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officer/requests/${requestId}?officerId=${officerId}`,
      { cache: "no-store" }
    );
    
    if (!res.ok) {
      return null;
    }
    
    return res.json();
  } catch {
    return null;
  }
}

// Fetch all officers (for supervisor)
async function getOfficers(): Promise<OfficerListItem[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officers`,
      { cache: "no-store" }
    );
    
    if (!res.ok) {
      return [];
    }
    
    return res.json();
  } catch {
    return [];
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

// Format date helper
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Calculate deadline status
function getDeadlineStatus(deadline: string): { text: string; variant: "green" | "yellow" | "red" } {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffTime = deadlineDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return { text: "Overdue", variant: "red" };
  } else if (diffDays <= 3) {
    return { text: `${diffDays} days left`, variant: "yellow" };
  }
  return { text: `${diffDays} days left`, variant: "green" };
}

// URL params type
type Params = Promise<{
  id: string;
}>;

export default async function RequestDetailPage(props: { params: Params }) {
  const params = await props.params;
  const session = await getSession();
  
  if (!session) {
    redirect("/login");
  }
  
  const isSupervisor = session.role === "supervisor";
  const request = await getRequestById(params.id, session.officerId);
  
  if (!request) {
    return (
      <div className="p-8">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Request not found</p>
            <Link href="/requests">
              <Button className="mt-4">Back to Requests</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const officers = isSupervisor ? await getOfficers() : [];
  const deadlineStatus = getDeadlineStatus(request.deadline);
  
  // Update request action server action
  async function updateRequestStatus(formData: FormData) {
    "use server";
    
    const newStatus = formData.get("status") as string;
    const notes = formData.get("notes") as string;
    const officerId = formData.get("officerId") as string;
    
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officer/requests/${params.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
            notes,
            assignOfficerId: officerId,
          }),
        }
      );
      
      if (res.ok) {
        revalidatePath(`/requests/${params.id}`);
      }
    } catch (error) {
      console.error("Failed to update request:", error);
    }
  }

  // Add note action server action
  async function addNote(formData: FormData) {
    "use server";
    
    const note = formData.get("note") as string;
    
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/v1/officer/requests/${params.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            notes: note,
          }),
        }
      );
      
      if (res.ok) {
        revalidatePath(`/requests/${params.id}`);
      }
    } catch (error) {
      console.error("Failed to add note:", error);
    }
  }

  return (
    <div className="p-8">
      {/* Back button */}
      <Link href="/requests">
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Requests
        </Button>
      </Link>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Request Info Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{request.ticketId}</CardTitle>
                  <CardDescription className="mt-1">
                    Submitted on {formatDate(request.createdAt)}
                  </CardDescription>
                </div>
                <Badge variant={getStatusBadgeVariant(request.status)} className="text-sm">
                  {request.status.replace("_", " ")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Category & Deadline */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Category</p>
                    <p className="font-medium">{request.categoryName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className={`h-5 w-5 ${
                    deadlineStatus.variant === "red" ? "text-red-500" :
                    deadlineStatus.variant === "yellow" ? "text-yellow-500" :
                    "text-green-500"
                  }`} />
                  <div>
                    <p className="text-sm text-muted-foreground">Deadline</p>
                    <p className={`font-medium ${
                      deadlineStatus.variant === "red" ? "text-red-600" :
                      deadlineStatus.variant === "yellow" ? "text-yellow-600" :
                      ""
                    }`}>
                      {formatDate(request.deadline)}
                    </p>
                    <p className={`text-xs ${
                      deadlineStatus.variant === "red" ? "text-red-500" :
                      deadlineStatus.variant === "yellow" ? "text-yellow-500" :
                      "text-green-500"
                    }`}>
                      {deadlineStatus.text}
                    </p>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              {/* Description */}
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {request.description}
                </p>
              </div>
              
              {/* Officer Notes */}
              {request.officerNotes && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-2">Officer Notes</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {request.officerNotes}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          
          {/* Documents Card */}
          <Card>
            <CardHeader>
              <CardTitle>Submitted Documents</CardTitle>
            </CardHeader>
            <CardContent>
              {request.documents.length === 0 ? (
                <p className="text-muted-foreground">No documents uploaded</p>
              ) : (
                <div className="space-y-2">
                  {request.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{doc.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.fileType}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {request.activityLogs
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((log) => (
                    <div key={log.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                        <div className="flex-1 w-px bg-border" />
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-medium">{log.action}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(log.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Citizen Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Citizen Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{request.citizenName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{request.citizenEmail}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{request.citizenPhone}</p>
              </div>
            </CardContent>
          </Card>
          
          {/* Assigned Officer Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Assigned Officer
              </CardTitle>
            </CardHeader>
            <CardContent>
              {request.assignedOfficer ? (
                <p className="font-medium">{request.assignedOfficer.name}</p>
              ) : (
                <p className="text-muted-foreground">Not assigned</p>
              )}
            </CardContent>
          </Card>
          
          {/* Action Buttons */}
          {request.status !== "completed" && (
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {/* Start Review */}
                {request.status === "pending" && (
                  <form action={updateRequestStatus}>
                    <input type="hidden" name="status" value="in_review" />
                    <Button type="submit" className="w-full">
                      <Send className="mr-2 h-4 w-4" />
                      Start Review
                    </Button>
                  </form>
                )}
                
                {/* Approve */}
                {request.status === "in_review" && (
                  <form action={updateRequestStatus}>
                    <input type="hidden" name="status" value="approved" />
                    <Textarea
                      name="notes"
                      placeholder="Enter approval notes..."
                      className="mb-2"
                    />
                    <Button type="submit" className="w-full">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve Request
                    </Button>
                  </form>
                )}
                
                {/* Reject */}
                {request.status === "in_review" && (
                  <form action={updateRequestStatus}>
                    <input type="hidden" name="status" value="rejected" />
                    <Textarea
                      name="notes"
                      placeholder="Enter rejection reason..."
                      className="mb-2"
                      required
                    />
                    <Button type="submit" variant="destructive" className="w-full">
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject Request
                    </Button>
                  </form>
                )}
                
                {/* Complete (for approved) */}
                {request.status === "approved" && (
                  <form action={updateRequestStatus}>
                    <input type="hidden" name="status" value="completed" />
                    <Button type="submit" className="w-full">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Mark as Completed
                    </Button>
                  </form>
                )}
                
                {/* Request More Info */}
                {(request.status === "pending" || request.status === "in_review") && (
                  <form action={addNote} className="space-y-2">
                    <Textarea
                      name="note"
                      placeholder="What additional information do you need?"
                      required
                    />
                    <Button type="submit" variant="outline" className="w-full">
                      <AlertCircle className="mr-2 h-4 w-4" />
                      Request More Info
                    </Button>
                  </form>
                )}
                
                {/* Supervisor: Assign to Officer */}
                {isSupervisor && !request.assignedOfficer && (
                  <form action={updateRequestStatus}>
                    <input type="hidden" name="status" value="in_review" />
                    <Select name="officerId" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select officer" />
                      </SelectTrigger>
                      <SelectContent>
                        {officers.map((officer) => (
                          <SelectItem key={officer.id} value={officer.id}>
                            {officer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button type="submit" variant="outline" className="w-full mt-2">
                      <UserPlus className="mr-2 h-4 w-4" />
                      Assign to Officer
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}
          
          {/* Add Notes Form */}
          <Card>
            <CardHeader>
              <CardTitle>Add Note</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={addNote} className="space-y-2">
                <Textarea
                  name="note"
                  placeholder="Add internal notes..."
                  className="min-h-[100px]"
                />
                <Button type="submit" className="w-full">
                  Save Note
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}