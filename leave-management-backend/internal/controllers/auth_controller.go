package controllers

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/hariram/leave-management/internal/services"
	"github.com/hariram/leave-management/pkg/utils"
)

type AuthController struct {
	authService services.AuthService
}

type RegisterRequest struct {
	Name     string `json:"name" binding:"required,min=2,max=120"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6,max=72"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6,max=72"`
}

func NewAuthController(authService services.AuthService) *AuthController {
	return &AuthController{authService: authService}
}

func (c *AuthController) RegisterRoutes(rg *gin.RouterGroup) {
	auth := rg.Group("/auth")
	auth.POST("/register", c.Register)
	auth.POST("/login", c.Login)
}

// Register godoc
// @Summary Register employee account
// @Tags Auth
// @Accept json
// @Produce json
// @Param request body RegisterRequest true "Register payload"
// @Success 201 {object} map[string]interface{}
// @Router /api/v1/auth/register [post]
func (c *AuthController) Register(ctx *gin.Context) {
	var input RegisterRequest
	if err := ctx.ShouldBindJSON(&input); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "VALIDATION_ERROR", utils.ValidationErrorMessage(err))
		return
	}

	employee, token, err := c.authService.Register(
		utils.NormalizeText(input.Name),
		strings.ToLower(utils.NormalizeText(input.Email)),
		input.Password,
	)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "REGISTER_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusCreated, gin.H{
		"token": token,
		"user": gin.H{
			"id":               employee.ID,
			"name":             employee.Name,
			"email":            employee.Email,
			"role":             employee.Role,
			"manager_id":       employee.ManagerID,
			"total_leave_days": employee.TotalLeaveDays,
			"used_leave_days":  employee.UsedLeaveDays,
			"created_at":       employee.CreatedAt,
			"updated_at":       employee.UpdatedAt,
		},
	})
}

// Login godoc
// @Summary Login with email and password
// @Tags Auth
// @Accept json
// @Produce json
// @Param request body LoginRequest true "Login payload"
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/auth/login [post]
func (c *AuthController) Login(ctx *gin.Context) {
	var input LoginRequest
	if err := ctx.ShouldBindJSON(&input); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "VALIDATION_ERROR", utils.ValidationErrorMessage(err))
		return
	}

	employee, token, err := c.authService.Login(strings.ToLower(utils.NormalizeText(input.Email)), input.Password)
	if err != nil {
		utils.JSONError(ctx, http.StatusUnauthorized, "LOGIN_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":               employee.ID,
			"name":             employee.Name,
			"email":            employee.Email,
			"role":             employee.Role,
			"manager_id":       employee.ManagerID,
			"total_leave_days": employee.TotalLeaveDays,
			"used_leave_days":  employee.UsedLeaveDays,
			"created_at":       employee.CreatedAt,
			"updated_at":       employee.UpdatedAt,
		},
	})
}
