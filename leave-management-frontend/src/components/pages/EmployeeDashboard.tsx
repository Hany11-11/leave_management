import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { StatsCard } from "@/components/molecules/StatsCard";
import { LeaveBalanceCard } from "@/components/molecules/LeaveBalanceCard";
import { LeaveTable } from "@/components/molecules/LeaveTable";
import { LeaveRequestForm } from "@/components/molecules/LeaveRequestForm";
import { Button } from "@/components/atoms/Button";
import { StatusBadge } from "@/components/molecules";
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
import { Plus, Calendar, CheckCircle, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import type {
  LeaveRequest,
  CreateLeaveRequest,
  EmployeeDashboard as EmployeeDashboardData,
} from "@/types";
import { Badge } from "@/components/atoms/Badge";
import { format, differenceInDays } from "date-fns";
import { leaveTypeLabels } from "@/types";

export function EmployeeDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] =
    useState<EmployeeDashboardData | null>(null);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dashboardRes, leavesRes] = await Promise.all([
        api.get("/dashboard/me"),
        api.get("/leaves/me"),
      ]);
      setDashboardData(dashboardRes.data.data);
      setLeaves(leavesRes.data.data || []);
    } catch (_error) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitRequest = async (data: CreateLeaveRequest) => {
    setIsSubmitting(true);
    try {
      await api.post("/leaves", data);
      toast.success("Leave request submitted successfully");
      setShowRequestForm(false);
      fetchData();
    } catch (_error) {
      toast.error("Failed to submit leave request");
      throw _error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const pendingCount = leaves.filter((l) => l.status === "pending").length;
  const approvedCount = leaves.filter((l) => l.status === "approved").length;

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
            <span className="text-sm font-medium text-primary">Dashboard</span>
            <span className="text-muted-foreground">/</span>
            <span className="text-sm text-muted-foreground">Overview</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome back,{" "}
            <span className="text-gradient">{user?.name?.split(" ")[0]}</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Track your leave balance and manage your time off requests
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Pending Requests"
          value={pendingCount}
          icon={<Clock className="h-7 w-7" />}
          gradient="warning"
        />
        <StatsCard
          title="Approved"
          value={approvedCount}
          icon={<CheckCircle className="h-7 w-7" />}
          gradient="success"
        />
        <StatsCard
          title="Total Requests"
          value={leaves.length}
          icon={<Calendar className="h-7 w-7" />}
          gradient="info"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <LeaveBalanceCard
            remainingDays={dashboardData?.remaining_leave_days || 0}
            totalDays={dashboardData?.total_leave_days || 20}
            leaveBalance={dashboardData?.leave_balance}
          />
        </div>

        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border/50 bg-muted/30">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Recent Leave Requests
                </CardTitle>
                {dashboardData?.my_recent_leaves &&
                  dashboardData.my_recent_leaves.length > 0 && (
                    <Badge variant="secondary">
                      {dashboardData.my_recent_leaves.length} recent
                    </Badge>
                  )}
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <LeaveTable
                leaves={dashboardData?.my_recent_leaves || []}
                isLoading={isLoading}
                onView={handleView}
                showEmployee={false}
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
            <DialogTitle>Leave Request Details</DialogTitle>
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
