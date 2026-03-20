package services

import (
	"errors"
	"math"
	"strings"
	"time"

	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/internal/repositories"
)

type LeaveService interface {
	CreateLeaveRequest(request *models.LeaveRequest) error
	ApproveOrRejectLeave(requestID uint, reviewerID uint, status string, comment string) (*models.LeaveRequest, error)
	ListMyLeaveRequests(employeeID uint, page, limit int) ([]models.LeaveRequest, error)
	CountMyLeaveRequests(employeeID uint) (int64, error)
	ListAllLeaveRequests(page, limit int) ([]models.LeaveRequest, error)
	CountAllLeaveRequests() (int64, error)
	ListPendingRequests() ([]models.LeaveRequest, error)
	ListRecentMyLeaves(employeeID uint, limit int) ([]models.LeaveRequest, error)
}

type leaveService struct {
	leaveRepo    repositories.LeaveRepository
	employeeRepo repositories.EmployeeRepository
}

func NewLeaveService(leaveRepo repositories.LeaveRepository, employeeRepo repositories.EmployeeRepository) LeaveService {
	return &leaveService{leaveRepo: leaveRepo, employeeRepo: employeeRepo}
}

func (s *leaveService) CreateLeaveRequest(request *models.LeaveRequest) error {
	if request.StartDate.After(request.EndDate) {
		return errors.New("start_date must be before or equal to end_date")
	}

	if _, err := s.employeeRepo.GetByID(request.EmployeeID); err != nil {
		return errors.New("employee not found")
	}

	overlap, err := s.leaveRepo.HasOverlap(request.EmployeeID, request.StartDate, request.EndDate)
	if err != nil {
		return err
	}
	if overlap {
		return errors.New("overlapping leave request already exists")
	}

	request.Type = strings.ToLower(strings.TrimSpace(request.Type))
	request.Reason = strings.TrimSpace(request.Reason)

	request.Status = models.LeaveStatusPending
	return s.leaveRepo.Create(request)
}

func (s *leaveService) ApproveOrRejectLeave(requestID uint, reviewerID uint, status string, comment string) (*models.LeaveRequest, error) {
	leave, err := s.leaveRepo.GetByID(requestID)
	if err != nil {
		return nil, errors.New("leave request not found")
	}

	reviewer, err := s.employeeRepo.GetByID(reviewerID)
	if err != nil {
		return nil, errors.New("reviewer not found")
	}

	if reviewer.Role != "manager" && reviewer.Role != "admin" {
		return nil, errors.New("only manager or admin can review leave requests")
	}

	normalizedStatus := strings.ToLower(status)
	if normalizedStatus != models.LeaveStatusApproved && normalizedStatus != models.LeaveStatusRejected {
		return nil, errors.New("status must be approved or rejected")
	}
	if leave.Status != models.LeaveStatusPending {
		return nil, errors.New("leave request already reviewed")
	}

	comment = strings.TrimSpace(comment)
	if normalizedStatus == models.LeaveStatusApproved {
		employee, err := s.employeeRepo.GetByID(leave.EmployeeID)
		if err != nil {
			return nil, errors.New("employee not found")
		}

		days := int(math.Ceil(leave.EndDate.Sub(leave.StartDate).Hours()/24)) + 1
		if days <= 0 {
			return nil, errors.New("invalid leave date range")
		}

		remaining := employee.TotalLeaveDays - employee.UsedLeaveDays
		if remaining < days {
			return nil, errors.New("insufficient leave balance")
		}

		employee.UsedLeaveDays += days
		if err := s.employeeRepo.Update(employee); err != nil {
			return nil, err
		}
	}

	now := time.Now()
	leave.Status = normalizedStatus
	leave.ReviewComment = comment
	leave.ReviewedByID = &reviewerID
	leave.ReviewedAt = &now

	if err := s.leaveRepo.Update(leave); err != nil {
		return nil, err
	}

	return s.leaveRepo.GetByID(leave.ID)
}

func (s *leaveService) ListMyLeaveRequests(employeeID uint, page, limit int) ([]models.LeaveRequest, error) {
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	offset := (page - 1) * limit
	return s.leaveRepo.ListByEmployeePaginated(employeeID, offset, limit)
}

func (s *leaveService) CountMyLeaveRequests(employeeID uint) (int64, error) {
	return s.leaveRepo.CountByEmployee(employeeID)
}

func (s *leaveService) ListAllLeaveRequests(page, limit int) ([]models.LeaveRequest, error) {
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	offset := (page - 1) * limit
	return s.leaveRepo.ListAllPaginated(offset, limit)
}

func (s *leaveService) CountAllLeaveRequests() (int64, error) {
	return s.leaveRepo.CountAll()
}

func (s *leaveService) ListPendingRequests() ([]models.LeaveRequest, error) {
	return s.leaveRepo.ListPending()
}

func (s *leaveService) ListRecentMyLeaves(employeeID uint, limit int) ([]models.LeaveRequest, error) {
	if limit <= 0 {
		limit = 5
	}
	return s.leaveRepo.ListRecentByEmployee(employeeID, limit)
}
