package repositories

import (
	"time"

	"github.com/hariram/leave-management/internal/models"
	"gorm.io/gorm"
)

type LeaveRepository interface {
	Create(request *models.LeaveRequest) error
	GetByID(id uint) (*models.LeaveRequest, error)
	ListByEmployee(employeeID uint) ([]models.LeaveRequest, error)
	ListByEmployeePaginated(employeeID uint, offset, limit int) ([]models.LeaveRequest, error)
	ListRecentByEmployee(employeeID uint, limit int) ([]models.LeaveRequest, error)
	ListAllPaginated(offset, limit int) ([]models.LeaveRequest, error)
	ListPending() ([]models.LeaveRequest, error)
	Update(request *models.LeaveRequest) error
	HasOverlap(employeeID uint, startDate, endDate time.Time) (bool, error)
	CountByEmployee(employeeID uint) (int64, error)
	CountAll() (int64, error)
	CountPending() (int64, error)
	CountApprovedByRange(from time.Time, to time.Time) (int64, error)
	CountRejectedByRange(from time.Time, to time.Time) (int64, error)
}

type leaveRepository struct {
	db *gorm.DB
}

func NewLeaveRepository(db *gorm.DB) LeaveRepository {
	return &leaveRepository{db: db}
}

func (r *leaveRepository) Create(request *models.LeaveRequest) error {
	return r.db.Create(request).Error
}

func (r *leaveRepository) GetByID(id uint) (*models.LeaveRequest, error) {
	var request models.LeaveRequest
	if err := r.db.Preload("Employee").Preload("ReviewedBy").First(&request, id).Error; err != nil {
		return nil, err
	}
	return &request, nil
}

func (r *leaveRepository) ListByEmployee(employeeID uint) ([]models.LeaveRequest, error) {
	var requests []models.LeaveRequest
	if err := r.db.Preload("ReviewedBy").
		Where("employee_id = ?", employeeID).
		Order("created_at desc").
		Find(&requests).Error; err != nil {
		return nil, err
	}
	return requests, nil
}

func (r *leaveRepository) ListByEmployeePaginated(employeeID uint, offset, limit int) ([]models.LeaveRequest, error) {
	var requests []models.LeaveRequest
	if err := r.db.Preload("ReviewedBy").
		Where("employee_id = ?", employeeID).
		Order("created_at desc").
		Offset(offset).
		Limit(limit).
		Find(&requests).Error; err != nil {
		return nil, err
	}
	return requests, nil
}

func (r *leaveRepository) ListRecentByEmployee(employeeID uint, limit int) ([]models.LeaveRequest, error) {
	var requests []models.LeaveRequest
	if err := r.db.Where("employee_id = ?", employeeID).
		Order("created_at desc").
		Limit(limit).
		Find(&requests).Error; err != nil {
		return nil, err
	}
	return requests, nil
}

func (r *leaveRepository) ListAllPaginated(offset, limit int) ([]models.LeaveRequest, error) {
	var requests []models.LeaveRequest
	if err := r.db.Preload("Employee").Preload("ReviewedBy").
		Order("created_at desc").
		Offset(offset).
		Limit(limit).
		Find(&requests).Error; err != nil {
		return nil, err
	}
	return requests, nil
}

func (r *leaveRepository) ListPending() ([]models.LeaveRequest, error) {
	var requests []models.LeaveRequest
	if err := r.db.Preload("Employee").
		Where("status = ?", models.LeaveStatusPending).
		Order("created_at asc").
		Find(&requests).Error; err != nil {
		return nil, err
	}
	return requests, nil
}

func (r *leaveRepository) Update(request *models.LeaveRequest) error {
	return r.db.Save(request).Error
}

func (r *leaveRepository) HasOverlap(employeeID uint, startDate, endDate time.Time) (bool, error) {
	var count int64
	err := r.db.Model(&models.LeaveRequest{}).
		Where("employee_id = ?", employeeID).
		Where("status IN ?", []string{models.LeaveStatusPending, models.LeaveStatusApproved}).
		Where("start_date <= ? AND end_date >= ?", endDate, startDate).
		Count(&count).Error
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

func (r *leaveRepository) CountByEmployee(employeeID uint) (int64, error) {
	var count int64
	if err := r.db.Model(&models.LeaveRequest{}).Where("employee_id = ?", employeeID).Count(&count).Error; err != nil {
		return 0, err
	}
	return count, nil
}

func (r *leaveRepository) CountAll() (int64, error) {
	var count int64
	if err := r.db.Model(&models.LeaveRequest{}).Count(&count).Error; err != nil {
		return 0, err
	}
	return count, nil
}

func (r *leaveRepository) CountPending() (int64, error) {
	var count int64
	if err := r.db.Model(&models.LeaveRequest{}).Where("status = ?", models.LeaveStatusPending).Count(&count).Error; err != nil {
		return 0, err
	}
	return count, nil
}

func (r *leaveRepository) CountApprovedByRange(from time.Time, to time.Time) (int64, error) {
	var count int64
	if err := r.db.Model(&models.LeaveRequest{}).
		Where("status = ? AND reviewed_at >= ? AND reviewed_at < ?", models.LeaveStatusApproved, from, to).
		Count(&count).Error; err != nil {
		return 0, err
	}
	return count, nil
}

func (r *leaveRepository) CountRejectedByRange(from time.Time, to time.Time) (int64, error) {
	var count int64
	if err := r.db.Model(&models.LeaveRequest{}).
		Where("status = ? AND reviewed_at >= ? AND reviewed_at < ?", models.LeaveStatusRejected, from, to).
		Count(&count).Error; err != nil {
		return 0, err
	}
	return count, nil
}
