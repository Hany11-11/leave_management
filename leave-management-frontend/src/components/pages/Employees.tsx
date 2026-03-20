import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/atoms/Table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/atoms/Dialog";

import { Badge } from "@/components/atoms/Badge";
import { Plus, Pencil, Trash2, Search, Loader2, Users, Sparkles } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import type { User, CreateEmployee, UpdateEmployee, UserRole } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const employeeSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .optional()
    .refine(
      (value) => !value || value.length >= 6,
      "Password must be at least 6 characters",
    ),
  role: z.string().min(1, "Role is required"),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

export function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
  });

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await api.get(`/employees?page=${page}&limit=10`);
      setEmployees(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (_error) {
      toast.error("Failed to load employees");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleOpenDialog = (employee?: User) => {
    if (employee) {
      setEditingEmployee(employee);
      reset({
        name: employee.name,
        email: employee.email,
        password: "",
        role: employee.role,
      });
    } else {
      setEditingEmployee(null);
      reset({
        name: "",
        email: "",
        password: "",
        role: "",
      });
    }
    setShowDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (user?.id === id) {
      toast.error("You cannot delete your own account");
      return;
    }

    if (!confirm("Are you sure you want to delete this employee?")) return;

    try {
      await api.delete(`/employees/${id}`);
      toast.success("Employee deleted successfully");
      fetchEmployees();
    } catch (_error) {
      toast.error("Failed to delete employee");
    }
  };

  const onSubmit = async (data: EmployeeFormData) => {
    if (!editingEmployee && !data.password) {
      setError("password", {
        type: "manual",
        message: "Password is required",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingEmployee) {
        const updateData: UpdateEmployee = {
          name: data.name,
          email: data.email,
          role: data.role as UserRole,
        };

        if (data.password) {
          updateData.password = data.password;
        }

        await api.patch(`/employees/${editingEmployee.id}`, updateData);
        toast.success("Employee updated successfully");
      } else {
        const createData: CreateEmployee = {
          name: data.name,
          email: data.email,
          password: data.password!,
          role: data.role as UserRole,
        };
        await api.post("/employees", createData);
        toast.success("Employee created successfully");
      }
      setShowDialog(false);
      fetchEmployees();
    } catch (_error) {
      toast.error(
        `Failed to ${editingEmployee ? "update" : "create"} employee`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-primary">Management</span>
            <span className="text-muted-foreground">/</span>
            <span className="text-sm text-muted-foreground">Employees</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground text-lg">
            Manage your organization's employees and roles
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gradient h-12 px-6 text-base font-semibold shadow-lg shadow-primary/20">
          <Plus className="h-5 w-5 mr-2" />
          Add Employee
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Employee List
            </CardTitle>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Employee</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmployees.map((employee) => (
                      <TableRow key={employee.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                              <span className="text-sm font-semibold text-primary">
                                {employee.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </span>
                            </div>
                            {employee.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{employee.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">{employee.role}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(employee)}
                              className="hover:bg-primary/10"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(employee.id)}
                              disabled={user?.id === employee.id}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              title={
                                user?.id === employee.id
                                  ? "You cannot delete your own account"
                                  : "Delete employee"
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-purple-600">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <DialogTitle>
                {editingEmployee ? "Edit Employee" : "Add New Employee"}
              </DialogTitle>
            </div>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">Name</Label>
              <Input
                id="name"
                {...register("name")}
                className={`h-11 ${errors.name ? 'border-destructive' : ''}`}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                className={`h-11 ${errors.email ? 'border-destructive' : ''}`}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            {!editingEmployee && (
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                  className={`h-11 ${errors.password ? 'border-destructive' : ''}`}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-sm font-medium">Role</Label>
              <select
                {...register("role")}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-4 py-2 text-sm input-focus"
              >
                <option value="">Select role</option>
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role && (
                <p className="text-sm text-destructive">{errors.role.message}</p>
              )}
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDialog(false)}
                className="h-11"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gradient h-11">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingEmployee ? "Updating..." : "Creating..."}
                  </>
                ) : editingEmployee ? (
                  "Update Employee"
                ) : (
                  "Create Employee"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
