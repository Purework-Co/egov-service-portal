'use client';

import Link from "next/link";
import { useTranslation } from "react-i18next";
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
  AlertCircle,
  MapPin,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  description: string | null;
  deadlineDays: number;
  requiredDocuments: string[];
}

interface CategoriesListProps {
  categories: Category[];
}

export function CategoriesList({ categories }: CategoriesListProps) {
  const { t } = useTranslation();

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

  if (categories.length > 0) {
    return (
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
                  <span>{category.requiredDocuments.length} {t('home.documentsRequired')}</span>
                  <span>{category.deadlineDays} {t('home.daysProcessing')}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="text-center py-12 text-muted-foreground">
      <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
      <p>{t('home.noServicesAvailable')}</p>
    </div>
  );
}