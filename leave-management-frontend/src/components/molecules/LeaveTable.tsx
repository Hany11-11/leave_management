import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/atoms/Table";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { format, differenceInDays } from "date-fns";
import { Eye, Check, X, ChevronLeft, ChevronRight } from "lucide-react";
import { leaveTypeLabels, type LeaveRequest } from "@/types";

interface LeaveTableProps {
  leaves: LeaveRequest[];
  isLoading?: boolean;
  onView?: (leave: LeaveRequest) => void;
  onApprove?: (leave: LeaveRequest) => void;
  onReject?: (leave: LeaveRequest) => void;
  showActions?: boolean;
  showEmployee?: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

export function LeaveTable({
  leaves,
  isLoading,
  onView,
  onApprove,
  onReject,
  showActions = false,
  showEmployee = true,
  page = 1,
  totalPages = 1,
  onPageChange,
}: LeaveTableProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (leaves.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No leave requests found</p>
      </div>
    );
  }

  const calculateDays = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return differenceInDays(endDate, startDate) + 1;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {showEmployee && <TableHead>Employee</TableHead>}
              <TableHead>Leave Type</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Days</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaves.map((leave) => (
              <TableRow key={leave.id}>
                {showEmployee && (
                  <TableCell className="font-medium">
                    {leave.employee?.name || "N/A"}
                  </TableCell>
                )}
                <TableCell>
                  <Badge variant="secondary">
                    {leaveTypeLabels[leave.type]}
                  </Badge>
                </TableCell>
                <TableCell>
                  {format(new Date(leave.start_date), "MMM dd, yyyy")}
                </TableCell>
                <TableCell>
                  {format(new Date(leave.end_date), "MMM dd, yyyy")}
                </TableCell>
                <TableCell>
                  {calculateDays(leave.start_date, leave.end_date)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={leave.status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {onView && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onView(leave)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    {showActions && leave.status === "pending" && (
                      <>
                        {onApprove && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onApprove(leave)}
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {onReject && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onReject(leave)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(page + 1)}
              disabled={page === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
