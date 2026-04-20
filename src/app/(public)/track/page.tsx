"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  FileText,
  Send,
  Calendar,
  User,
  Mail,
  Phone,
} from "lucide-react";

// Form validation schema
const trackFormSchema = z.object({
  ticketId: z.string().min(1, "Ticket ID is required"),
});

type TrackFormData = z.infer<typeof trackFormSchema>;

// Request type
interface RequestData {
  id: string;
  ticketId: string;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  description: string;
  status: string;
  createdAt: string;
  deadline: string;
  category: {
    name: string;
  };
  activityLogs: Array<{
    id: string;
    action: string;
    description: string;
    createdAt: string;
  }>;
  feedback?: {
    id: string;
    rating: number;
    comment: string | null;
  } | null;
}

// Status step configuration
const statusSteps = [
  { key: "pending", label: "Submitted", icon: FileText },
  { key: "in_review", label: "In Review", icon: Search },
  { key: "approved", label: "Approved", icon: CheckCircle2 },
  { key: "rejected", label: "Rejected", icon: AlertCircle },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
];

export default function TrackStatusPage() {
  const searchParams = useSearchParams();
  const ticketIdParam = searchParams.get("id");

  const [requestData, setRequestData] = useState<RequestData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const autoSearchedRef = useRef(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TrackFormData>({
    resolver: zodResolver(trackFormSchema),
  });

  // Pre-fill form and trigger search when ticket ID in URL
  useEffect(() => {
    if (ticketIdParam && !autoSearchedRef.current) {
      autoSearchedRef.current = true;
      setValue("ticketId", ticketIdParam);

      // Define the search function inside effect to avoid dependency issues
      const searchRequest = async () => {
        setIsLoading(true);
        setSearchError(null);
        setRequestData(null);

        try {
          const response = await fetch(
            `/api/v1/requests/track?ticketId=${encodeURIComponent(ticketIdParam)}`
          );

          const result = await response.json();

          if (!response.ok) {
            setSearchError(result.error || "Failed to fetch request");
            return;
          }

          setRequestData(result);
        } catch (error) {
          console.error("Error searching request:", error);
          setSearchError("An unexpected error occurred. Please try again.");
        } finally {
          setIsLoading(false);
        }
      };

      searchRequest();
    }
  }, [ticketIdParam, setValue]);

  // Get current status index
  const currentStatusIndex = requestData
    ? statusSteps.findIndex((s) => s.key === requestData.status.toLowerCase())
    : -1;

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      in_review: "bg-blue-100 text-blue-800 border-blue-300",
      approved: "bg-green-100 text-green-800 border-green-300",
      rejected: "bg-red-100 text-red-800 border-red-300",
      completed: "bg-green-100 text-green-800 border-green-300",
    };
    return statusMap[status.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  // Search handler
  function onSearch(data: TrackFormData) {
    setIsLoading(true);
    setSearchError(null);
    setRequestData(null);

    try {
      const response = fetch(
        `/api/v1/requests/track?ticketId=${encodeURIComponent(
          data.ticketId
        )}`
      ).then((res) => res.json());

      response.then((result) => {
        if (!result.error) {
          setRequestData(result);
        } else {
          setSearchError(result.error || "Failed to fetch request");
        }
      }).catch((error) => {
        console.error("Error searching request:", error);
        setSearchError("An unexpected error occurred. Please try again.");
      }).finally(() => {
        setIsLoading(false);
      });
    } catch (error) {
      console.error("Error searching request:", error);
      setSearchError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  }

  // Feedback submit handler
  async function submitFeedback(rating: number, comment: string) {
    if (!requestData) return;

    setIsSubmittingFeedback(true);

    try {
      const response = await fetch("/api/v1/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId: requestData.id,
          rating,
          comment,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setFeedbackMessage(result.error || "Failed to submit feedback");
        return;
      }

      setRequestData({
        ...requestData,
        feedback: { id: result.id, rating, comment },
      });
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setFeedbackMessage("Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmittingFeedback(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <Header />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Search Form */}
          {!requestData && (
            <Card>
              <CardHeader>
                <CardTitle>Track Your Request</CardTitle>
                <CardDescription>
                  Enter your Ticket ID to track your request status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSearch)} className="space-y-4">
                  {searchError && (
                    <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <div className="text-sm">{searchError}</div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="ticketId">Ticket ID</Label>
                    <Input
                      id="ticketId"
                      placeholder="TKT-XXXXXXXX"
                      {...register("ticketId")}
                    />
                    {errors.ticketId && (
                      <p className="text-sm text-destructive">
                        {errors.ticketId.message}
                      </p>
                    )}
                  </div>

                  

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="mr-2 h-4 w-4" />
                    )}
                    {isLoading ? "Searching..." : "Track Status"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Results */}
          {requestData && (
            <div className="space-y-6">
              {/* Back Button */}
              <Button
                variant="ghost"
                onClick={() => setRequestData(null)}
                className="mb-4"
              >
                ← Search Another Request
              </Button>

              {/* Status Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Request Status</CardTitle>
                      <CardDescription className="font-mono mt-1">
                        {requestData.ticketId}
                      </CardDescription>
                    </div>
                    <Badge
                      className={`px-3 py-1 text-sm font-medium ${getStatusBadge(
                        requestData.status
                      )}`}
                    >
                      {requestData.status.replace("_", " ").toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Timeline Steps */}
                  <div className="flex items-center justify-between mb-8">
                    {statusSteps.slice(0, 4).map((step, index) => {
                      const Icon = step.icon;
                      const isCompleted = index < currentStatusIndex;
                      const isCurrent = index === currentStatusIndex;

                      return (
                        <div key={step.key} className="flex flex-col items-center">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                              isCompleted || isCurrent
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <p
                            className={`text-xs mt-2 text-center ${
                              isCurrent
                                ? "font-medium text-primary"
                                : "text-muted-foreground"
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Progress Bar */}
                  <div className="relative">
                    <div className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 bg-muted rounded" />
                    <div
                      className="absolute left-0 top-1/2 h-1 -translate-y-1/2 bg-primary rounded transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          (currentStatusIndex / 3) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Request Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Request Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{requestData.citizenName}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{requestData.citizenEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{requestData.citizenPhone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Submitted On
                        </p>
                        <p className="font-medium">
                          {formatDate(requestData.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      Category
                    </p>
                    <p className="font-medium">{requestData.category.name}</p>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      Description
                    </p>
                    <p className="text-sm">{requestData.description}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Activity Log */}
              {requestData.activityLogs.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Activity History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {requestData.activityLogs.map((log, index) => (
                        <div key={log.id} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                              <Clock className="h-4 w-4" />
                            </div>
                            {index < requestData.activityLogs.length - 1 && (
                              <div className="w-0.5 flex-1 bg-muted mt-2" />
                            )}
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
              )}

              {/* Feedback Form */}
              {requestData.status === "completed" &&
                !requestData.feedback && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Provide Feedback</CardTitle>
                      <CardDescription>
                        Help us improve our service by providing feedback
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <FeedbackForm
                        onSubmit={submitFeedback}
                        isSubmitting={isSubmittingFeedback}
                        error={feedbackMessage}
                      />
                    </CardContent>
                  </Card>
                )}

              {/* Existing Feedback */}
              {requestData.feedback && (
                <Card>
                  <CardHeader>
                    <CardTitle>Your Feedback</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={
                            star <= requestData.feedback!.rating
                              ? "text-yellow-500"
                              : "text-muted"
                          }
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    {requestData.feedback.comment && (
                      <p className="text-sm text-muted-foreground">
                        {requestData.feedback.comment}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Feedback Form Component
function FeedbackForm({
  onSubmit,
  isSubmitting,
  error,
}: {
  onSubmit: (rating: number, comment: string) => void;
  isSubmitting: boolean;
  error: string;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating > 0) {
      onSubmit(rating, comment);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm">{error}</div>
        </div>
      )}

      <div>
        <Label>Rating</Label>
        <div className="flex gap-1 mt-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-2xl transition-colors ${
                star <= rating ? "text-yellow-500" : "text-muted hover:text-yellow-400"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">Comment (Optional)</Label>
        <Textarea
          id="comment"
          placeholder="Tell us about your experience..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={isSubmitting || rating === 0}>
        {isSubmitting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send className="mr-2 h-4 w-4" />
        )}
        Submit Feedback
      </Button>
    </form>
  );
}