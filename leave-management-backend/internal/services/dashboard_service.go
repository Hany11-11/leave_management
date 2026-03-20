package services

import (
	"time"

	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/internal/repositories"
)

type CompanyDashboard struct {
	TotalEmployees    int64  `json:"total_employees"`
	PendingLeaves     int64  `json:"pending_leaves"`
	ApprovedThisMonth int64  `json:"approved_this_month"`
	RejectedThisMonth int64  `json:"rejected_this_month"`
	CurrentMonth      string `json:"current_month"`
}

type EmployeeDashboard struct {
	EmployeeID         uint                  `json:"employee_id"`
	RemainingLeaveDays int                   `json:"remaining_leave_days"`
	MyRecentLeaves     []models.LeaveRequest `json:"my_recent_leaves"`
}

type DashboardService interface {
	GetCompanySummary() (*CompanyDashboard, error)
	GetEmployeeSummary(employeeID uint) (*EmployeeDashboard, error)
}

type dashboardService struct {
	employeeRepo repositories.EmployeeRepository
	leaveRepo    repositories.LeaveRepository
}

func NewDashboardService(employeeRepo repositories.EmployeeRepository, leaveRepo repositories.LeaveRepository) DashboardService {
	return &dashboardService{
		employeeRepo: employeeRepo,
		leaveRepo:    leaveRepo,
	}
}

func (s *dashboardService) GetCompanySummary() (*CompanyDashboard, error) {
	employeeCount, err := s.employeeRepo.Count()
	if err != nil {
		return nil, err
	}

	pendingLeaves, err := s.leaveRepo.CountPending()
	if err != nil {
		return nil, err
	}

	now := time.Now()
	monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	nextMonthStart := monthStart.AddDate(0, 1, 0)
	approvedThisMonth, err := s.leaveRepo.CountApprovedByRange(monthStart, nextMonthStart)
	if err != nil {
		return nil, err
	}

	rejectedThisMonth, err := s.leaveRepo.CountRejectedByRange(monthStart, nextMonthStart)
	if err != nil {
		return nil, err
	}

	return &CompanyDashboard{
		TotalEmployees:    employeeCount,
		PendingLeaves:     pendingLeaves,
		ApprovedThisMonth: approvedThisMonth,
		RejectedThisMonth: rejectedThisMonth,
		CurrentMonth:      now.Format("2006-01"),
	}, nil
}

func (s *dashboardService) GetEmployeeSummary(employeeID uint) (*EmployeeDashboard, error) {
	employee, err := s.employeeRepo.GetByID(employeeID)
	if err != nil {
		return nil, err
	}

	recentLeaves, err := s.leaveRepo.ListRecentByEmployee(employeeID, 5)
	if err != nil {
		return nil, err
	}

	remaining := employee.TotalLeaveDays - employee.UsedLeaveDays
	if remaining < 0 {
		remaining = 0
	}

	return &EmployeeDashboard{
		EmployeeID:         employee.ID,
		RemainingLeaveDays: remaining,
		MyRecentLeaves:     recentLeaves,
	}, nil
}
