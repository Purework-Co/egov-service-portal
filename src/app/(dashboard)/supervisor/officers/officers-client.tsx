"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  Plus, 
  Edit, 
  RotateCcw,
  Eye,
  EyeOff,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Officer {
  id: string;
  name: string;
  username: string;
  role: string;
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

interface OfficersClientProps {
  session: OfficerPayload;
}

export function OfficersClient({ session }: OfficersClientProps) {
  const router = useRouter();
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    role: "officer",
  });
  const [resetPassword, setResetPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  
  // Fetch officers
  useEffect(() => {
    fetchOfficers();
  }, []);
  
  // Fetch officers
  async function fetchOfficers() {
    try {
      const res = await fetch("/api/v1/supervisor/officers");
      
      if (!res.ok) {
        throw new Error("Failed to fetch officers");
      }
      
      const data = await res.json();
      setOfficers(data);
    } catch (err) {
      setError("Failed to load officers");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }
  
  // Handle add officer
  async function handleAddOfficer() {
    if (!formData.username || !formData.password || !formData.name) {
      setError("Please fill in all required fields");
      return;
    }
    
    try {
      const res = await fetch("/api/v1/supervisor/officers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create officer");
      }
      
      router.refresh();
      setShowAddModal(false);
      setFormData({ username: "", password: "", name: "", role: "officer" });
      fetchOfficers();
    } catch (err: any) {
      setError(err.message);
    }
  }

  // Handle update officer
  async function handleUpdateOfficer() {
    if (!selectedOfficer) return;
    
    try {
      const updateData: any = {
        name: formData.name,
        role: formData.role,
        isActive,
        resetPassword: true,
        password: resetPassword,
      };
      
      const res = await fetch(`/api/v1/supervisor/officers/${selectedOfficer.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });
      
if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update officer");
      }
      
      router.refresh();
      setShowEditModal(false);
      setShowResetPasswordModal(false);
      setSelectedOfficer(null);
      setFormData({ username: "", password: "", name: "", role: "officer" });
      setResetPassword("");
      setIsActive(true);
      fetchOfficers();
    } catch (err: any) {
      setError(err.message);
    }
  }

  // Open edit modal
  function openEditModal(officer: Officer) {
    setSelectedOfficer(officer);
    setFormData({
      username: officer.username,
      password: "",
      name: officer.name,
      role: officer.role,
    });
    setIsActive(officer.isActive);
    setShowEditModal(true);
  }
  
  // Open reset password modal
  function openResetPasswordModal(officer: Officer) {
    setSelectedOfficer(officer);
    setShowResetPasswordModal(true);
  }
  
  // Cancel modals
  function closeModals() {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowResetPasswordModal(false);
    setSelectedOfficer(null);
    setFormData({ username: "", password: "", name: "", role: "officer" });
    setResetPassword("");
    setIsActive(true);
    setError("");
  }
  
  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Officer Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage officers and their account settings
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Officer
        </Button>
      </div>
      
      {/* Officers Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Officers</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading...
            </div>
          ) : officers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No officers found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned Tasks</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {officers.map((officer) => (
                  <TableRow key={officer.id}>
                    <TableCell className="font-medium">{officer.name}</TableCell>
                    <TableCell>{officer.username}</TableCell>
                    <TableCell className="capitalize">{officer.role}</TableCell>
                    <TableCell>
                      <Badge variant={officer.isActive ? "default" : "secondary"}>
                        {officer.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>{officer._count.requests}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(officer)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openResetPasswordModal(officer)}
                        >
                          <RotateCcw className="h-4 w-4" />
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
      
      {/* Add Officer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add New Officer</h2>
            
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter officer name"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Username</label>
                <Input
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="Enter username"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Password</label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Role</label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value || "officer" })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="officer">Officer</SelectItem>
                    <SelectItem value="supervisor">Supervisor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={closeModals}>
                Cancel
              </Button>
              <Button onClick={handleAddOfficer}>
                Add Officer
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Officer Modal */}
      {showEditModal && selectedOfficer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Officer</h2>
            
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter officer name"
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Role</label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value || "officer" })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="officer">Officer</SelectItem>
                    <SelectItem value="supervisor">Supervisor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={isActive ? "active" : "inactive"}
                  onValueChange={(value) => setIsActive(value === "active")}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={closeModals}>
                Cancel
              </Button>
              <Button onClick={handleUpdateOfficer}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Reset Password Modal */}
      {showResetPasswordModal && selectedOfficer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Reset Password</h2>
            <p className="text-muted-foreground mb-4">
              Enter a new password for {selectedOfficer.name}
            </p>
            
            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">New Password</label>
                <Input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={closeModals}>
                Cancel
              </Button>
              <Button onClick={handleUpdateOfficer}>
                Reset Password
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}