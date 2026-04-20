import Link from "next/link";
import { prisma } from "@/lib/db";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Briefcase,
  FileText,
  CreditCard,
  Shield,
  MapPin,
  AlertCircle,
} from "lucide-react";

export default async function Home() {
  // Fetch active categories from database
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  // Map category names to icons
  const getCategoryIcon = (name: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      "Building Permit": <Briefcase className="h-8 w-8" />,
      "Business License": <FileText className="h-8 w-8" />,
      "ID/Card Request": <CreditCard className="h-8 w-8" />,
      "Document Certification": <FileText className="h-8 w-8" />,
      "Service Complaint": <AlertCircle className="h-8 w-8" />,
    };
    return iconMap[name] || <FileText className="h-8 w-8" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-black">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 py-20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 para text-sm text-white/90">
                <Shield className="h-4 w-4" />
                <span>Government Services Portal</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                e-Government Service Portal
              </h1>
              <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                Submit requests, track status, and manage government services all in one place.
                Fast, reliable, and secure citizen services.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/submit">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto text-base px-8"
                  >
                    Submit Request
                  </Button>
                </Link>
                <Link href="/track">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto text-base px-8 border-white/30 text-white hover:bg-white/10 hover:text-white"
                  >
                    Track Status
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features / Categories Section */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                Available Services
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Choose from our range of government service categories.
                Submit your request and receive timely responses.
              </p>
            </div>

            {categories.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category) => (
                  <Link key={category.id} href="/submit">
                    <Card className="h-full transition-all duration-200 hover:shadow-lg hover:border-primary/50 cursor-pointer group">
                      <CardHeader>
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                            {getCategoryIcon(category.name)}
                          </div>
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-1">
                              {category.name}
                            </CardTitle>
                            <CardDescription>
                              {category.description || "Government service request"}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{category.requiredDocuments.length} documents required</span>
                          <span>{category.deadlineDays} days processing</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No services currently available. Please check back later.</p>
              </div>
            )}
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                A simple three-step process to handle your government requests
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
                  1
                </div>
                <h3 className="text-lg font-semibold mb-2">Submit Request</h3>
                <p className="text-muted-foreground text-sm">
                  Fill out the form with your details and required documents.
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
                  2
                </div>
                <h3 className="text-lg font-semibold mb-2">Track Status</h3>
                <p className="text-muted-foreground text-sm">
                  Use your ticket ID to monitor your request progress.
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
                  3
                </div>
                <h3 className="text-lg font-semibold mb-2">Receive Response</h3>
                <p className="text-muted-foreground text-sm">
                  Get updates on your request and provide feedback.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}