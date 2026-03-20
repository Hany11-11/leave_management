import { useState, useEffect, useCallback } from "react";
import { LeaveTable } from "@/components/molecules/LeaveTable";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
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
import { Badge } from "@/components/atoms/Badge";
import { Search, Download, FileText, Sparkles } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { leaveTypeLabels } from "@/types";
import { toast } from "sonner";
import api from "@/lib/api";
import type { LeaveRequest } from "@/types";
import { StatusBadge } from "@/components/molecules/StatusBadge";

export function AllLeaves() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const fetchLeaves = useCallback(async () => {
    try {
      const res = await api.get(`/leaves?page=${page}&limit=10`);
      setLeaves(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (_error) {
      toast.error("Failed to load leaves");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleView = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setViewDialogOpen(true);
  };

  const filteredLeaves = leaves.filter(
    (leave) =>
      leave.employee?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.type.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
            <span className="text-sm text-muted-foreground">All Leaves</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">
            All Leave Requests
          </h1>
          <p className="text-muted-foreground text-lg">
            View and manage all leave requests across the organization
          </p>
        </div>
        <Button variant="outline" className="h-11 px-6">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Leave Requests
            </CardTitle>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search leaves..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <LeaveTable
            leaves={filteredLeaves}
            isLoading={isLoading}
            onView={handleView}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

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
                  <p className="text-sm text-muted-foreground">Employee</p>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                      <span className="text-xs font-semibold text-primary">
                        {selectedLeave.employee?.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </span>
                    </div>
                    <p className="font-medium">
                      {selectedLeave.employee?.name}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Leave Type</p>
                  <Badge variant="secondary">
                    {leaveTypeLabels[selectedLeave.type]}
                  </Badge>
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
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={selectedLeave.status} />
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
