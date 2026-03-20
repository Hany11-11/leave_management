package services

import (
	"errors"
	"strings"

	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/internal/repositories"
	"github.com/hariram/leave-management/pkg/utils"
	"gorm.io/gorm"
)

type AuthService interface {
	Register(name, email, password string) (*models.Employee, string, error)
	Login(email, password string) (*models.Employee, string, error)
}

type authService struct {
	employeeRepo repositories.EmployeeRepository
}

func NewAuthService(employeeRepo repositories.EmployeeRepository) AuthService {
	return &authService{employeeRepo: employeeRepo}
}

func (s *authService) Register(name, email, password string) (*models.Employee, string, error) {
	email = strings.ToLower(utils.NormalizeText(email))
	name = utils.NormalizeText(name)
	password = strings.TrimSpace(password)

	if _, err := s.employeeRepo.GetByEmail(email); err == nil {
		return nil, "", errors.New("email already exists")
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, "", err
	}

	hash, err := utils.HashPassword(password)
	if err != nil {
		return nil, "", err
	}

	employee := &models.Employee{
		Name:           name,
		Email:          email,
		Password:       hash,
		Role:           "employee",
		TotalLeaveDays: 20,
		UsedLeaveDays:  0,
	}

	if err := s.employeeRepo.Create(employee); err != nil {
		return nil, "", err
	}

	token, err := utils.GenerateToken(employee.ID, employee.Email, employee.Role)
	if err != nil {
		return nil, "", err
	}

	return employee, token, nil
}

func (s *authService) Login(email, password string) (*models.Employee, string, error) {
	email = strings.ToLower(utils.NormalizeText(email))
	password = strings.TrimSpace(password)

	employee, err := s.employeeRepo.GetByEmail(email)
	if err != nil {
		return nil, "", errors.New("invalid credentials")
	}

	if !utils.CheckPasswordHash(password, employee.Password) {
		return nil, "", errors.New("invalid credentials")
	}

	token, err := utils.GenerateToken(employee.ID, employee.Email, employee.Role)
	if err != nil {
		return nil, "", err
	}

	return employee, token, nil
}
