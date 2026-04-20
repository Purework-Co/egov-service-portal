"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  FolderOpen, 
  Plus, 
  Edit, 
  Trash2,
  ToggleLeft,
  ToggleRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Category {
  id: string;
  name: string;
  description: string | null;
  deadlineDays: number;
  requiredDocuments: string[];
  isActive: boolean;
  createdAt: string;
  _count: {
    requests: number;
  };
}

interface OfficerPayload {
  sub: string;
  username: string;
  name: string;
  role: "officer" | "supervisor";
  officerId: string;
}

interface CategoriesClientProps {
  session: OfficerPayload;
}

export function CategoriesClient({ session }: CategoriesClientProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    deadlineDays: 7,
    requiredDocuments: "",
  });
  const [isActive, setIsActive] = useState(true);
  
  // Fetch categories
  useEffect(() => {
    fetchCategories();
  }, []);
  
  // Fetch categories
  async function fetchCategories() {
    try {
      const res = await fetch("/api/v1/supervisor/categories");
      
      if (!res.ok) {
        throw new Error("Failed to fetch categories");
      }
      
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      setError("Failed to load categories");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Handle add category
  async function handleAddCategory() {
    if (!formData.name || !formData.deadlineDays) {
      setError("Please fill in all required fields");
      return;
    }
    
    try {
      const requiredDocs = formData.requiredDocuments
        .split(",")
        .map((doc) => doc.trim())
        .filter((doc) => doc);
      
      const res = await fetch("/api/v1/supervisor/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          deadlineDays: parseInt(formData.deadlineDays.toString()),
          requiredDocuments: requiredDocs,
        }),
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create category");
      }
      
      router.refresh();
      setShowAddModal(false);
      setFormData({
        name: "",
        description: "",
        deadlineDays: 7,
        requiredDocuments: "",
      });
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    }
  }
  
  // Handle update category
  async function handleUpdateCategory() {
    if (!selectedCategory) return;
    
    try {
      const requiredDocs = formData.requiredDocuments
        .split(",")
        .map((doc) => doc.trim())
        .filter((doc) => doc);
      
      const updateData = {
        name: formData.name,
        description: formData.description,
        deadlineDays: parseInt(formData.deadlineDays.toString()),
        requiredDocuments: requiredDocs,
        isActive,
      };
      
      const res = await fetch(`/api/v1/supervisor/categories/${selectedCategory.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });
      
if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update category");
      }
      
      router.refresh();
      setShowEditModal(false);
      setSelectedCategory(null);
      setFormData({
        name: "",
        description: "",
        deadlineDays: 7,
        requiredDocuments: "",
      });
      setIsActive(true);
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    }
  }

  // Handle toggle active
  async function handleToggleActive(category: Category) {
    try {
      const res = await fetch(`/api/v1/supervisor/categories/${category.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: !category.isActive,
        }),
      });
      
if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update category");
      }
      
      router.refresh();
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    }
  }

  // Handle delete category
  async function handleDeleteCategory(category: Category) {
    if (!confirm("Are you sure you want to delete this category?")) {
      return;
    }
    
    try {
      const res = await fetch(`/api/v1/supervisor/categories/${category.id}`, {
        method: "DELETE",
      });
      
if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete category");
      }
      
      router.refresh();
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    }
  }

  // Open edit modal
  function openEditModal(category: Category) {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
      deadlineDays: category.deadlineDays,
      requiredDocuments: category.requiredDocuments.join(", "),
    });
    setIsActive(category.isActive);
    setShowEditModal(true);
  }
  
  // Cancel modals
  function closeModals() {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedCategory(null);
    setFormData({
      name: "",
      description: "",
      deadlineDays: 7,
      requiredDocuments: "",
    });
    setIsActive(true);
    setError("");
  }
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Category Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage request categories and their settings
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>
      
      {/* Categories Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading...
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No categories found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Deadline Days</TableHead>
                  <TableHead>Required Documents</TableHead>
                  <TableHead>Requests</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.name}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {category.description || "-"}
                    </TableCell>
                    <TableCell>{category.deadlineDays} days</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {category.requiredDocuments.length > 0 
                        ? category.requiredDocuments.join(", ") 
                        : "-"}
                    </TableCell>
                    <TableCell>{category._count.requests}</TableCell>
                    <TableCell>
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(category)}
                        >
                          {category.isActive ? (
                            <ToggleRight className="h-4 w-4" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(category)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteCategory(category)}
                          disabled={category._count.requests > 0}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      
      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add New Category</h2>
            
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter category name"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter description"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Deadline Days *</label>
                <Input
                  type="number"
                  value={formData.deadlineDays}
                  onChange={(e) => setFormData({ ...formData, deadlineDays: parseInt(e.target.value) })}
                  placeholder="7"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Required Documents</label>
                <Input
                  value={formData.requiredDocuments}
                  onChange={(e) => setFormData({ ...formData, requiredDocuments: e.target.value })}
                  placeholder="Comma-separated (e.g., ID, Proof of Residence)"
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Separate multiple documents with commas
                </p>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={closeModals}>
                Cancel
              </Button>
              <Button onClick={handleAddCategory}>
                Add Category
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Category Modal */}
      {showEditModal && selectedCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Category</h2>
            
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter category name"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter description"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Deadline Days *</label>
                <Input
                  type="number"
                  value={formData.deadlineDays}
                  onChange={(e) => setFormData({ ...formData, deadlineDays: parseInt(e.target.value) })}
                  placeholder="7"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Required Documents</label>
                <Input
                  value={formData.requiredDocuments}
                  onChange={(e) => setFormData({ ...formData, requiredDocuments: e.target.value })}
                  placeholder="Comma-separated (e.g., ID, Proof of Residence)"
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Separate multiple documents with commas
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium">Status</label>
                <div className="flex items-center gap-2 mt-1">
                  <Button
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsActive(true)}
                  >
                    Active
                  </Button>
                  <Button
                    variant={!isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsActive(false)}
                  >
                    Inactive
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={closeModals}>
                Cancel
              </Button>
              <Button onClick={handleUpdateCategory}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}