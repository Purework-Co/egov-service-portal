"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, AlertCircle, Loader2, Upload, Copy, Check } from "lucide-react";

// Form validation schema
const requestFormSchema = z.object({
  citizenName: z.string().min(1, "Full name is required"),
  citizenEmail: z.string().email("Invalid email address"),
  citizenPhone: z.string().min(8, "Valid phone number is required"),
  categoryId: z.string().min(1, "Please select a category"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type RequestFormData = z.infer<typeof requestFormSchema>;

// Category type
interface Category {
  id: string;
  name: string;
  description: string | null;
  deadlineDays: number;
  requiredDocuments: string[];
}

export default function SubmitRequestPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestFormSchema),
  });

  const selectedCategoryId = watch("categoryId") || "";

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch("/api/v1/categories");
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCategories();
  }, []);

  // Get selected category details
  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  // Submit handler
  async function onSubmit(data: RequestFormData) {
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const response = await fetch("/api/v1/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 409 && result.existingTicketId) {
          setSubmitError(
            `${result.error} Your ticket ID: ${result.existingTicketId}`
          );
        } else {
          setSubmitError(result.error || t('request.submitError'));
        }
        return;
      }

      setSubmitSuccess(result.ticketId);
    } catch (error) {
      console.error("Error submitting request:", error);
      setSubmitError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Copy to clipboard function
  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(submitSuccess || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  }

  if (submitSuccess) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 mb-4">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">{t('request.requestSubmitted')}</h2>
                <p className="text-muted-foreground mb-6">
                  {t('request.requestSubmittedDescription')}
                </p>
                <div className="bg-muted rounded-lg p-4 mb-6">
                  <p className="text-sm text-muted-foreground mb-1">
                    {t('request.yourTicketIdIs')}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-2xl font-mono font-bold text-primary">
                      {submitSuccess}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={copyToClipboard}
                      className="h-8 w-8 shrink-0"
                      title={copied ? "Copied!" : "Copy ticket ID"}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {copied && (
                    <p className="text-sm text-green-600 mt-2">
                      Copied!
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  {t('request.saveTicketId')}
                </p>
                <div className="flex flex-col gap-3">
                  <Button onClick={() => router.push("/track")} className="w-full">
                    {t('request.trackStatus')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/")}
                    className="w-full"
                  >
                    {t('request.backToHome')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <Header />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>{t('request.newRequest')}</CardTitle>
              <CardDescription>
                {t('home.servicesDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {submitError && (
                    <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <div className="text-sm">{submitError}</div>
                    </div>
                  )}

                  {/* Full Name */}
                  <div className="space-y-2">
                    <Label htmlFor="citizenName">
                      {t('request.fullName')} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="citizenName"
                      placeholder={t('request.fullName')}
                      {...register("citizenName")}
                    />
                    {errors.citizenName && (
                      <p className="text-sm text-destructive">
                        {errors.citizenName.message}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="citizenEmail">
                      {t('request.emailAddress')} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="citizenEmail"
                      type="email"
                      placeholder="your.email@example.com"
                      {...register("citizenEmail")}
                    />
                    {errors.citizenEmail && (
                      <p className="text-sm text-destructive">
                        {errors.citizenEmail.message}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="citizenPhone">
                      {t('request.phoneNumber')} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="citizenPhone"
                      type="tel"
                      placeholder="+62 xxx xxxx"
                      {...register("citizenPhone")}
                    />
                    {errors.citizenPhone && (
                      <p className="text-sm text-destructive">
                        {errors.citizenPhone.message}
                      </p>
                    )}
                  </div>

                  {/* Category */}
                  <div className="space-y-2">
                    <Label htmlFor="category">
                      {t('request.serviceCategory')}{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      onValueChange={(value) => {
                        if (value) {
                          setValue("categoryId", value, { shouldValidate: true });
                        }
                      }}
                      value={selectedCategoryId}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder={t('request.selectCategory')}>
                          {(value) => {
                            if (!value) return null;
                            const category = categories.find((c) => c.id === value);
                            return category?.name || value;
                          }}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.categoryId && (
                      <p className="text-sm text-destructive">
                        {errors.categoryId.message}
                      </p>
                    )}
                  </div>

                  {/* Required Documents Info */}
                  {selectedCategory && (
                    <div className="rounded-lg bg-muted p-4">
                      <p className="font-medium mb-2">
                        {t('request.requiredDocuments')}:
                      </p>
                      <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                        {selectedCategory.requiredDocuments.map((doc, index) => (
                          <li key={index}>{doc}</li>
                        ))}
                      </ul>
                      <p className="text-sm text-muted-foreground mt-2">
                        {t('request.processingTime')}: {selectedCategory.deadlineDays} {t('home.daysProcessing')}
                      </p>
                    </div>
                  )}

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">
                      {t('request.description')} <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      placeholder={t('request.description')}
                      rows={5}
                      {...register("description")}
                    />
                    {errors.description && (
                      <p className="text-sm text-destructive">
                        {errors.description.message}
                      </p>
                    )}
                  </div>

                  {/* File Upload */}
                  <div className="space-y-2">
                    <Label htmlFor="documents">
                      {t('request.uploadDocuments')}{" "}
                      <span className="text-muted-foreground text-xs">
                        ({t('request.optional')})
                      </span>
                    </Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {t('request.clickToUpload')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t('request.fileTypes')}
                      </p>
                      <input
                        type="file"
                        id="documents"
                        multiple
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {isSubmitting ? t('request.submitting') : t('common.submit')}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}