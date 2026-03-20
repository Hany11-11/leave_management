export type UserRole = "admin" | "manager" | "employee";

export type LeaveStatus = "pending" | "approved" | "rejected";

export type LeaveType =
  | "annual"
  | "sick"
  | "casual"
  | "maternity"
  | "paternity"
  | "unpaid";

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  manager_id?: number;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LeaveRequest {
  id: number;
  employee_id: number;
  employee?: {
    name: string;
  };
  type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string;
  status: LeaveStatus;
  review_comment?: string;
  reviewed_by_id?: number;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateLeaveRequest {
  type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string;
}

export interface ReviewLeaveRequest {
  status: "approved" | "rejected";
  comment?: string;
}

export interface CreateEmployee {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  manager_id?: number;
}

export interface UpdateEmployee {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  manager_id?: number;
}

export interface CompanyDashboard {
  total_employees: number;
  pending_leaves: number;
  approved_this_month: number;
  rejected_this_month: number;
  current_month: string;
}

export interface EmployeeDashboard {
  employee_id: number;
  remaining_leave_days: number;
  total_leave_days: number;
  my_recent_leaves: LeaveRequest[];
  leave_balance?: {
    annual: { remaining: number; used: number; total: number };
    sick: { remaining: number; used: number; total: number };
    casual: { remaining: number; used: number; total: number };
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export const leaveTypeLabels: Record<LeaveType, string> = {
  annual: "Annual Leave",
  sick: "Sick Leave",
  casual: "Casual Leave",
  maternity: "Maternity Leave",
  paternity: "Paternity Leave",
  unpaid: "Unpaid Leave",
};

export const statusLabels: Record<LeaveStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const statusColors: Record<LeaveStatus, string> = {
  pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};
