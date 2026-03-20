import { useState, useEffect, useCallback } from "react";
import { LeaveTable } from "@/components/molecules/LeaveTable";
import { Button } from "@/components/atoms/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/atoms/Dialog";
import { Plus, Calendar, Sparkles } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import type {
  LeaveRequest,
  CreateLeaveRequest,
  EmployeeDashboard,
} from "@/types";
import { LeaveRequestForm } from "@/components/molecules/LeaveRequestForm";
import { StatusBadge } from "@/components/molecules/StatusBadge";
import { Badge } from "@/components/atoms/Badge";
import { format, differenceInDays } from "date-fns";
import { leaveTypeLabels } from "@/types";
import { LeaveBalanceCard } from "@/components/molecules/LeaveBalanceCard";

export function MyLeaves() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [dashboardData, setDashboardData] = useState<EmployeeDashboard | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLeaves = useCallback(async () => {
    try {
      const res = await api.get(`/leaves/me?page=${page}&limit=10`);
      setLeaves(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (_error) {
      toast.error("Failed to load leaves");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/dashboard/me");
      setDashboardData(res.data.data);
    } catch (_error) {
      console.error("Failed to load dashboard");
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchDashboard();
  }, [fetchLeaves]);

  const handleSubmitRequest = async (data: CreateLeaveRequest) => {
    setIsSubmitting(true);
    try {
      await api.post("/leaves", data);
      toast.success("Leave request submitted successfully");
      setShowRequestForm(false);
      fetchLeaves();
    } catch (_error) {
      toast.error("Failed to submit leave request");
      throw _error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleView = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setViewDialogOpen(true);
  };

  const calculateDays = (start: string, end: string) => {
    return differenceInDays(new Date(end), new Date(start)) + 1;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-primary">Leaves</span>
            <span className="text-muted-foreground">/</span>
            <span className="text-sm text-muted-foreground">My Leaves</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">
            My Leave Requests
          </h1>
          <p className="text-muted-foreground text-lg">
            View and manage your leave history
          </p>
        </div>
        <Button
          onClick={() => setShowRequestForm(true)}
          className="gradient h-12 px-6 text-base font-semibold shadow-lg shadow-primary/20"
        >
          <Plus className="h-5 w-5 mr-2" />
          New Request
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <LeaveBalanceCard
            remainingDays={dashboardData?.remaining_leave_days || 0}
            totalDays={dashboardData?.total_leave_days || 20}
            leaveBalance={dashboardData?.leave_balance}
          />
        </div>

        <div className="lg:col-span-3">
          <Card className="overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/50">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Leave History
                </CardTitle>
                <Badge variant="secondary">{leaves.length} requests</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <LeaveTable
                leaves={leaves}
                isLoading={isLoading}
                onView={handleView}
                showEmployee={false}
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-purple-600">
                <Calendar className="h-5 w-5 text-primary-foreground" />
              </div>
              <DialogTitle>Request New Leave</DialogTitle>
            </div>
          </DialogHeader>
          <LeaveRequestForm
            onSubmit={handleSubmitRequest}
            isLoading={isSubmitting}
            onCancel={() => setShowRequestForm(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-purple-600">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <DialogTitle>Leave Request Details</DialogTitle>
            </div>
          </DialogHeader>
          {selectedLeave && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Leave Type</p>
                  <Badge variant="secondary" className="font-medium">
                    {leaveTypeLabels[selectedLeave.type]}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={selectedLeave.status} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Start Date</p>
                  <p className="font-medium">
                    {format(new Date(selectedLeave.start_date), "MMM dd, yyyy")}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">End Date</p>
                  <p className="font-medium">
                    {format(new Date(selectedLeave.end_date), "MMM dd, yyyy")}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Days</p>
                  <p className="font-medium">
                    {calculateDays(
                      selectedLeave.start_date,
                      selectedLeave.end_date,
                    )}{" "}
                    days
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Reason</p>
                <p className="font-medium p-3 rounded-lg bg-muted/50">
                  {selectedLeave.reason}
                </p>
              </div>
              {selectedLeave.review_comment && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Manager Comment
                  </p>
                  <p className="font-medium p-3 rounded-lg bg-primary/5 border border-primary/10">
                    {selectedLeave.review_comment}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
