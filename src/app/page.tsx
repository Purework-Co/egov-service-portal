"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { CategoriesList } from "@/components/shared/CategoriesList";
import { Shield } from "lucide-react";
import { useTranslation } from "react-i18next";

// Category type (matches database schema)
interface Category {
  id: string;
  name: string;
  description: string | null;
  deadlineDays: number;
  requiredDocuments: string[];
}

export default function Home() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch("/api/v1/categories", {
          cache: "no-store",
        });
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCategories();
  }, []);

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
                <span>{t("home.governmentServicesPortal")}</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                {t("home.welcome")}
              </h1>
              <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                {t("home.heroDescription")}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/submit">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto text-base px-8"
                  >
                    {t("home.cta")}
                  </Button>
                </Link>
                <Link href="/track">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto text-base px-8 border-white text-white bg-white/10 hover:bg-white/20 hover:text-white"
                  >
                    {t("home.track")}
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
                {t("home.availableServices")}
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                {t("home.servicesDescription")}
              </p>
            </div>

            <Suspense fallback={<CategoriesListSkeleton />}>
              {!isLoading && <CategoriesList categories={categories} />}
            </Suspense>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                {t("home.howItWorks")}
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                {t("home.howItWorksDescription")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
                  1
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  {t("home.step1Title")}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {t("home.step1Description")}
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
                  2
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  {t("home.step2Title")}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {t("home.step2Description")}
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
                  3
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  {t("home.step3Title")}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {t("home.step3Description")}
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

// Skeleton loader for categories
function CategoriesListSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-40 rounded-lg border bg-card animate-pulse" />
      ))}
    </div>
  );
}