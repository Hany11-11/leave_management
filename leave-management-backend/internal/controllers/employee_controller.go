package controllers

import (
	"math"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/hariram/leave-management/internal/middleware"
	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/internal/services"
	"github.com/hariram/leave-management/pkg/utils"
)

type EmployeeController struct {
	employeeService services.EmployeeService
}

func NewEmployeeController(employeeService services.EmployeeService) *EmployeeController {
	return &EmployeeController{employeeService: employeeService}
}

type EmployeeRequest struct {
	Name           string `json:"name" binding:"required,min=2,max=120"`
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"required,min=6,max=72"`
	Role           string `json:"role" binding:"required,oneof=admin manager employee"`
	ManagerID      *uint  `json:"manager_id"`
	TotalLeaveDays int    `json:"total_leave_days" binding:"omitempty,min=1,max=365"`
	UsedLeaveDays  int    `json:"used_leave_days" binding:"omitempty,min=0,max=365"`
}

type EmployeeUpdateRequest struct {
	Name           string `json:"name" binding:"required,min=2,max=120"`
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"omitempty,min=6,max=72"`
	Role           string `json:"role" binding:"required,oneof=admin manager employee"`
	ManagerID      *uint  `json:"manager_id"`
	TotalLeaveDays int    `json:"total_leave_days" binding:"omitempty,min=1,max=365"`
	UsedLeaveDays  int    `json:"used_leave_days" binding:"omitempty,min=0,max=365"`
}

type EmployeeResponse struct {
	ID             uint   `json:"id"`
	Name           string `json:"name"`
	Email          string `json:"email"`
	Role           string `json:"role"`
	ManagerID      *uint  `json:"manager_id,omitempty"`
	TotalLeaveDays int    `json:"total_leave_days"`
	UsedLeaveDays  int    `json:"used_leave_days"`
	CreatedAt      string `json:"created_at"`
	UpdatedAt      string `json:"updated_at"`
}

func toEmployeeResponse(employee *models.Employee) EmployeeResponse {
	return EmployeeResponse{
		ID:             employee.ID,
		Name:           employee.Name,
		Email:          employee.Email,
		Role:           employee.Role,
		ManagerID:      employee.ManagerID,
		TotalLeaveDays: employee.TotalLeaveDays,
		UsedLeaveDays:  employee.UsedLeaveDays,
		CreatedAt:      employee.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt:      employee.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}

func (c *EmployeeController) RegisterRoutes(rg *gin.RouterGroup) {
	admin := rg.Group("/employees")
	admin.Use(middleware.RequireRoles("admin"))
	admin.POST("", c.CreateEmployee)
	admin.GET("", c.ListEmployees)
	admin.GET("/:id", c.GetEmployee)
	admin.PUT("/:id", c.UpdateEmployee)
	admin.PATCH("/:id", c.UpdateEmployee)
	admin.DELETE("/:id", c.DeleteEmployee)
}

// CreateEmployee godoc
// @Summary Create employee (Admin only)
// @Tags Employees
// @Accept json
// @Produce json
// @Param request body EmployeeRequest true "Employee payload"
// @Success 201 {object} map[string]interface{}
// @Router /api/v1/employees [post]
func (c *EmployeeController) CreateEmployee(ctx *gin.Context) {
	var input EmployeeRequest
	if err := ctx.ShouldBindJSON(&input); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "VALIDATION_ERROR", utils.ValidationErrorMessage(err))
		return
	}

	employee := &models.Employee{
		Name:           utils.NormalizeText(input.Name),
		Email:          strings.ToLower(utils.NormalizeText(input.Email)),
		Password:       input.Password,
		Role:           strings.ToLower(utils.NormalizeText(input.Role)),
		ManagerID:      input.ManagerID,
		TotalLeaveDays: input.TotalLeaveDays,
		UsedLeaveDays:  input.UsedLeaveDays,
	}

	if err := c.employeeService.CreateEmployee(employee); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "CREATE_EMPLOYEE_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusCreated, toEmployeeResponse(employee))
}

// ListEmployees godoc
// @Summary List employees (Admin only)
// @Tags Employees
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/employees [get]
func (c *EmployeeController) ListEmployees(ctx *gin.Context) {
	page, _ := strconv.Atoi(ctx.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(ctx.DefaultQuery("limit", "10"))
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	total, err := c.employeeService.CountEmployees()
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_EMPLOYEES_FAILED", "failed to count employees")
		return
	}

	employees, err := c.employeeService.ListEmployees(page, limit)
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_EMPLOYEES_FAILED", "failed to list employees")
		return
	}

	data := make([]EmployeeResponse, 0, len(employees))
	for i := range employees {
		data = append(data, toEmployeeResponse(&employees[i]))
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))
	if totalPages == 0 {
		totalPages = 1
	}

	ctx.JSON(http.StatusOK, gin.H{
		"success":    true,
		"data":       data,
		"page":       page,
		"limit":      limit,
		"total":      total,
		"totalPages": totalPages,
	})
}

// GetEmployee godoc
// @Summary Get employee by ID (Admin only)
// @Tags Employees
// @Produce json
// @Param id path int true "Employee ID"
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/employees/{id} [get]
func (c *EmployeeController) GetEmployee(ctx *gin.Context) {
	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_ID", "invalid employee id")
		return
	}

	employee, err := c.employeeService.GetEmployee(uint(id))
	if err != nil {
		utils.JSONError(ctx, http.StatusNotFound, "EMPLOYEE_NOT_FOUND", "employee not found")
		return
	}
	utils.JSONSuccess(ctx, http.StatusOK, toEmployeeResponse(employee))
}

// UpdateEmployee godoc
// @Summary Update employee (Admin only)
// @Tags Employees
// @Accept json
// @Produce json
// @Param id path int true "Employee ID"
// @Param request body EmployeeUpdateRequest true "Employee update payload"
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/employees/{id} [put]
func (c *EmployeeController) UpdateEmployee(ctx *gin.Context) {
	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_ID", "invalid employee id")
		return
	}

	var input EmployeeUpdateRequest
	if err := ctx.ShouldBindJSON(&input); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "VALIDATION_ERROR", utils.ValidationErrorMessage(err))
		return
	}

	employee := &models.Employee{
		Name:           utils.NormalizeText(input.Name),
		Email:          strings.ToLower(utils.NormalizeText(input.Email)),
		Password:       input.Password,
		Role:           strings.ToLower(utils.NormalizeText(input.Role)),
		ManagerID:      input.ManagerID,
		TotalLeaveDays: input.TotalLeaveDays,
		UsedLeaveDays:  input.UsedLeaveDays,
	}

	current, err := c.employeeService.GetEmployee(uint(id))
	if err != nil {
		utils.JSONError(ctx, http.StatusNotFound, "EMPLOYEE_NOT_FOUND", "employee not found")
		return
	}

	if employee.TotalLeaveDays == 0 {
		employee.TotalLeaveDays = current.TotalLeaveDays
	}
	if employee.UsedLeaveDays == 0 {
		employee.UsedLeaveDays = current.UsedLeaveDays
	}

	updated, err := c.employeeService.UpdateEmployee(uint(id), employee)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "UPDATE_EMPLOYEE_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusOK, toEmployeeResponse(updated))
}

// DeleteEmployee godoc
// @Summary Delete employee (Admin only)
// @Tags Employees
// @Produce json
// @Param id path int true "Employee ID"
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/employees/{id} [delete]
func (c *EmployeeController) DeleteEmployee(ctx *gin.Context) {
	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_ID", "invalid employee id")
		return
	}

	authUserID, ok := middleware.GetAuthUserID(ctx)
	if !ok {
		utils.JSONError(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "Unauthorized")
		return
	}

	if authUserID == uint(id) {
		utils.JSONError(ctx, http.StatusForbidden, "FORBIDDEN", "you cannot delete your own account")
		return
	}

	if err := c.employeeService.DeleteEmployee(uint(id)); err != nil {
		utils.JSONError(ctx, http.StatusNotFound, "DELETE_EMPLOYEE_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusOK, gin.H{"message": "employee deleted"})
}
