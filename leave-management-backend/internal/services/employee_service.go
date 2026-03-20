package services

import (
	"errors"
	"strings"

	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/internal/repositories"
	"github.com/hariram/leave-management/pkg/utils"
	"gorm.io/gorm"
)

type EmployeeService interface {
	CreateEmployee(employee *models.Employee) error
	GetEmployee(id uint) (*models.Employee, error)
	ListEmployees(page, limit int) ([]models.Employee, error)
	CountEmployees() (int64, error)
	UpdateEmployee(id uint, update *models.Employee) (*models.Employee, error)
	DeleteEmployee(id uint) error
}

type employeeService struct {
	employeeRepo repositories.EmployeeRepository
}

func NewEmployeeService(employeeRepo repositories.EmployeeRepository) EmployeeService {
	return &employeeService{employeeRepo: employeeRepo}
}

func (s *employeeService) CreateEmployee(employee *models.Employee) error {
	employee.Email = strings.ToLower(utils.NormalizeText(employee.Email))
	employee.Name = utils.NormalizeText(employee.Name)
	employee.Role = strings.ToLower(utils.NormalizeText(employee.Role))

	if employee.TotalLeaveDays <= 0 {
		employee.TotalLeaveDays = 20
	}

	if _, err := s.employeeRepo.GetByEmail(employee.Email); err == nil {
		return errors.New("employee email already exists")
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}

	hash, err := utils.HashPassword(employee.Password)
	if err != nil {
		return err
	}
	employee.Password = hash

	return s.employeeRepo.Create(employee)
}

func (s *employeeService) GetEmployee(id uint) (*models.Employee, error) {
	return s.employeeRepo.GetByID(id)
}

func (s *employeeService) ListEmployees(page, limit int) ([]models.Employee, error) {
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	offset := (page - 1) * limit
	return s.employeeRepo.ListPaginated(offset, limit)
}

func (s *employeeService) CountEmployees() (int64, error) {
	return s.employeeRepo.Count()
}

func (s *employeeService) UpdateEmployee(id uint, update *models.Employee) (*models.Employee, error) {
	existing, err := s.employeeRepo.GetByID(id)
	if err != nil {
		return nil, err
	}

	existing.Name = utils.NormalizeText(update.Name)
	existing.Role = strings.ToLower(utils.NormalizeText(update.Role))
	existing.ManagerID = update.ManagerID
	existing.TotalLeaveDays = update.TotalLeaveDays
	existing.UsedLeaveDays = update.UsedLeaveDays

	newEmail := strings.ToLower(utils.NormalizeText(update.Email))
	if newEmail != existing.Email {
		if _, err := s.employeeRepo.GetByEmail(newEmail); err == nil {
			return nil, errors.New("employee email already exists")
		} else if !errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, err
		}
		existing.Email = newEmail
	}

	if strings.TrimSpace(update.Password) != "" {
		hash, err := utils.HashPassword(update.Password)
		if err != nil {
			return nil, err
		}
		existing.Password = hash
	}

	if err := s.employeeRepo.Update(existing); err != nil {
		return nil, err
	}

	return existing, nil
}

func (s *employeeService) DeleteEmployee(id uint) error {
	if _, err := s.employeeRepo.GetByID(id); err != nil {
		return err
	}
	return s.employeeRepo.Delete(id)
}
