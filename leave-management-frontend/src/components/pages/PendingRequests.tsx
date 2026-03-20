import { useState, useEffect } from "react";
import { PendingRequestsTable } from "@/components/organisms/PendingRequestsTable";
import { ReviewDialog } from "@/components/molecules/ReviewDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/atoms/Dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { toast } from "sonner";
import api from "@/lib/api";
import type { LeaveRequest } from "@/types";
import { Badge } from "@/components/atoms/Badge";
import { StatusBadge } from "@/components/molecules/StatusBadge";
import { format, differenceInDays } from "date-fns";
import { leaveTypeLabels } from "@/types";

export function PendingRequests() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(
    null,
  );
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get("/leaves/pending");
      setRequests(res.data.data || []);
    } catch (_error) {
      toast.error("Failed to load pending requests");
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
      fetchRequests();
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pending Requests</h1>
        <p className="text-muted-foreground">
          Review and approve leave requests
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <PendingRequestsTable
            requests={requests}
            isLoading={isLoading}
            onView={handleView}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        </CardContent>
      </Card>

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
            <DialogTitle>Leave Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Employee</p>
                  <p className="font-medium">
                    {selectedRequest.employee?.name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Leave Type</p>
                  <p className="font-medium">
                    {leaveTypeLabels[selectedRequest.type]}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Start Date</p>
                  <p className="font-medium">
                    {format(
                      new Date(selectedRequest.start_date),
                      "MMM dd, yyyy",
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">End Date</p>
                  <p className="font-medium">
                    {format(new Date(selectedRequest.end_date), "MMM dd, yyyy")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Days</p>
                  <p className="font-medium">
                    {calculateDays(
                      selectedRequest.start_date,
                      selectedRequest.end_date,
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={selectedRequest.status} />
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reason</p>
                <p className="font-medium">{selectedRequest.reason}</p>
              </div>
              {selectedRequest.review_comment && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Manager Comment
                  </p>
                  <p className="font-medium">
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
