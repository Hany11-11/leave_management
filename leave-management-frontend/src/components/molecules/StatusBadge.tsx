import { Badge } from "@/components/atoms/Badge";
import { statusColors, statusLabels, type LeaveStatus } from "@/types";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: LeaveStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      className={cn("border-transparent", statusColors[status], className)}
    >
      {statusLabels[status]}
    </Badge>
  );
}
