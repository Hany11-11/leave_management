package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hariram/leave-management/internal/middleware"
	"github.com/hariram/leave-management/internal/services"
	"github.com/hariram/leave-management/pkg/utils"
)

type DashboardController struct {
	dashboardService services.DashboardService
}

func NewDashboardController(dashboardService services.DashboardService) *DashboardController {
	return &DashboardController{dashboardService: dashboardService}
}

func (c *DashboardController) RegisterRoutes(rg *gin.RouterGroup) {
	dashboard := rg.Group("/dashboard")
	dashboard.GET("/company", middleware.RequireRoles("admin", "manager"), c.GetCompanySummary)
	dashboard.GET("/me", middleware.RequireRoles("employee", "manager", "admin"), c.GetEmployeeSummary)
}

// GetCompanySummary godoc
// @Summary Company dashboard stats (Admin/Manager)
// @Tags Dashboard
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/dashboard/company [get]
func (c *DashboardController) GetCompanySummary(ctx *gin.Context) {
	summary, err := c.dashboardService.GetCompanySummary()
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "DASHBOARD_FAILED", "failed to load company dashboard")
		return
	}
	utils.JSONSuccess(ctx, http.StatusOK, summary)
}

// GetEmployeeSummary godoc
// @Summary Employee dashboard
// @Tags Dashboard
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/dashboard/me [get]
func (c *DashboardController) GetEmployeeSummary(ctx *gin.Context) {
	userID, ok := middleware.GetAuthUserID(ctx)
	if !ok {
		utils.JSONError(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "Unauthorized")
		return
	}

	summary, err := c.dashboardService.GetEmployeeSummary(userID)
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "DASHBOARD_FAILED", "failed to load employee dashboard")
		return
	}

	utils.JSONSuccess(ctx, http.StatusOK, summary)
}
