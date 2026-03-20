import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/atoms/Table';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { Button } from '@/components/atoms/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atoms/Card';
import { Eye, Check, X, Clock, Sparkles } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { leaveTypeLabels, type LeaveRequest } from '@/types';
import { Badge } from '@/components/atoms/Badge';

interface PendingRequestsTableProps {
  requests: LeaveRequest[];
  isLoading?: boolean;
  onView: (request: LeaveRequest) => void;
  onApprove: (request: LeaveRequest) => void;
  onReject: (request: LeaveRequest) => void;
}

export function PendingRequestsTable({
  requests,
  isLoading,
  onView,
  onApprove,
  onReject,
}: PendingRequestsTableProps) {
  const calculateDays = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return differenceInDays(endDate, startDate) + 1;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (requests.length === 0) {
    return (
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/50">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Pending Requests
          </CardTitle>
        </CardHeader>
        <CardContent className="p-12 text-center">
          <div className="p-4 rounded-full bg-muted/50 w-fit mx-auto mb-4">
            <Sparkles className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-lg">All caught up!</p>
          <p className="text-sm text-muted-foreground mt-1">No pending requests to review</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-muted/30 border-b border-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Pending Requests
          </CardTitle>
          <Badge variant="secondary">{requests.length} pending</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="rounded-xl border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Employee</TableHead>
                <TableHead>Leave Type</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                        <span className="text-xs font-semibold text-primary">
                          {request.employee?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      </div>
                      {request.employee?.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{leaveTypeLabels[request.type]}</Badge>
                  </TableCell>
                  <TableCell>{format(new Date(request.start_date), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>{format(new Date(request.end_date), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    <span className="font-semibold">{calculateDays(request.start_date, request.end_date)}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={request.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onView(request)}
                        className="hover:bg-primary/10"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onApprove(request)}
                        className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onReject(request)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
