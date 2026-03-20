import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { StatsCard } from "@/components/molecules/StatsCard";
import { PendingRequestsTable } from "@/components/organisms/PendingRequestsTable";
import { DashboardCharts } from "@/components/organisms/DashboardCharts";
import { ReviewDialog } from "@/components/molecules/ReviewDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/atoms/Dialog";
import { Users, Clock, CheckCircle, XCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import type { LeaveRequest, CompanyDashboard } from "@/types";
import { format, differenceInDays } from "date-fns";
import { Badge } from "@/components/atoms/Badge";
import { StatusBadge } from "@/components/molecules/StatusBadge";
import { leaveTypeLabels } from "@/types";

export function ManagerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<CompanyDashboard | null>(null);
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(
    null,
  );
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, pendingRes] = await Promise.all([
        api.get("/dashboard/company"),
        api.get("/leaves/pending"),
      ]);
      setStats(statsRes.data.data);
      setPendingRequests(pendingRes.data.data || []);
    } catch (_error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const handleApprove = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setReviewDialogOpen(true);
  };

  const handleReject = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setReviewDialogOpen(true);
  };

  const handleReview = async (
    status: "approved" | "rejected",
    comment?: string,
  ) => {
    if (!selectedRequest) return;
    setIsReviewing(true);

    try {
      await api.patch(`/leaves/${selectedRequest.id}/review`, {
        status,
        comment,
      });
      toast.success(`Leave request ${status} successfully`);
      setReviewDialogOpen(false);
      setSelectedRequest(null);
      fetchData();
    } catch (_error) {
      toast.error("Failed to review request");
    } finally {
      setIsReviewing(false);
    }
  };

  const calculateDays = (start: string, end: string) => {
    return differenceInDays(new Date(end), new Date(start)) + 1;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-primary">Dashboard</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm text-muted-foreground">Manager</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome back,{" "}
          <span className="text-gradient">{user?.name?.split(" ")[0]}</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Manage your team's leave requests and track approvals
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Pending Requests"
          value={stats?.pending_leaves || 0}
          icon={<Clock className="h-7 w-7" />}
          gradient="warning"
        />
        <StatsCard
          title="Approved"
          value={stats?.approved_this_month || 0}
          icon={<CheckCircle className="h-7 w-7" />}
          gradient="success"
        />
        <StatsCard
          title="Rejected"
          value={stats?.rejected_this_month || 0}
          icon={<XCircle className="h-7 w-7" />}
          gradient="warning"
        />
        <StatsCard
          title="Total Employees"
          value={stats?.total_employees || 0}
          icon={<Users className="h-7 w-7" />}
          gradient="info"
        />
      </div>

      <PendingRequestsTable
        requests={pendingRequests}
        isLoading={isLoading}
        onView={handleView}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {stats && <DashboardCharts stats={stats} />}

      <ReviewDialog
        open={reviewDialogOpen}
        onOpenChange={setReviewDialogOpen}
        leave={selectedRequest}
        onSubmit={handleReview}
        isLoading={isReviewing}
      />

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
          {selectedRequest && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Employee</p>
                  <p className="font-medium">
                    {selectedRequest.employee?.name}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Leave Type</p>
                  <Badge variant="secondary">
                    {leaveTypeLabels[selectedRequest.type]}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Start Date</p>
                  <p className="font-medium">
                    {format(
                      new Date(selectedRequest.start_date),
                      "MMM dd, yyyy",
                    )}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">End Date</p>
                  <p className="font-medium">
                    {format(new Date(selectedRequest.end_date), "MMM dd, yyyy")}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Days</p>
                  <p className="font-medium">
                    {calculateDays(
                      selectedRequest.start_date,
                      selectedRequest.end_date,
                    )}{" "}
                    days
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={selectedRequest.status} />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Reason</p>
                <p className="font-medium p-3 rounded-lg bg-muted/50">
                  {selectedRequest.reason}
                </p>
              </div>
              {selectedRequest.review_comment && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Manager Comment
                  </p>
                  <p className="font-medium p-3 rounded-lg bg-primary/5 border border-primary/10">
                    {selectedRequest.review_comment}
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
