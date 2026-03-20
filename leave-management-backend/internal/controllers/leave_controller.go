package controllers

import (
	"math"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/hariram/leave-management/internal/middleware"
	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/internal/services"
	"github.com/hariram/leave-management/pkg/utils"
)

const dateLayout = "2006-01-02"

type LeaveController struct {
	leaveService services.LeaveService
}

type CreateLeaveRequest struct {
	Type      string `json:"type" binding:"required,oneof=Annual Sick Casual Maternity Paternity Unpaid annual sick casual maternity paternity unpaid"`
	StartDate string `json:"start_date" binding:"required"`
	EndDate   string `json:"end_date" binding:"required"`
	Reason    string `json:"reason" binding:"required,min=5,max=1000"`
}

type ReviewLeaveRequest struct {
	Status  string `json:"status" binding:"required,oneof=approved rejected"`
	Comment string `json:"comment" binding:"omitempty,max=1000"`
}

func NewLeaveController(leaveService services.LeaveService) *LeaveController {
	return &LeaveController{leaveService: leaveService}
}

func (c *LeaveController) RegisterRoutes(rg *gin.RouterGroup) {
	leaves := rg.Group("/leaves")
	leaves.POST("", middleware.RequireRoles("employee", "manager", "admin"), c.CreateLeaveRequest)
	leaves.GET("", middleware.RequireRoles("manager", "admin"), c.ListAllLeaves)
	leaves.GET("/me", middleware.RequireRoles("employee", "manager", "admin"), c.ListMyLeaves)
	leaves.GET("/pending", middleware.RequireRoles("manager", "admin"), c.ListPendingLeaves)
	leaves.PATCH("/:id/review", middleware.RequireRoles("manager", "admin"), c.ReviewLeave)
}

// CreateLeaveRequest godoc
// @Summary Create leave request
// @Tags Leaves
// @Accept json
// @Produce json
// @Param request body CreateLeaveRequest true "Leave request payload"
// @Success 201 {object} map[string]interface{}
// @Router /api/v1/leaves [post]
func (c *LeaveController) CreateLeaveRequest(ctx *gin.Context) {
	userID, ok := middleware.GetAuthUserID(ctx)
	if !ok {
		utils.JSONError(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "Unauthorized")
		return
	}

	var input CreateLeaveRequest
	if err := ctx.ShouldBindJSON(&input); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "VALIDATION_ERROR", utils.ValidationErrorMessage(err))
		return
	}

	startDate, err := time.Parse(dateLayout, input.StartDate)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_DATE", "start_date must be in YYYY-MM-DD format")
		return
	}
	endDate, err := time.Parse(dateLayout, input.EndDate)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_DATE", "end_date must be in YYYY-MM-DD format")
		return
	}
	if startDate.After(endDate) {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_DATE_RANGE", "start_date must be before or equal to end_date")
		return
	}

	request := &models.LeaveRequest{
		EmployeeID: userID,
		Type:       strings.ToLower(utils.NormalizeText(input.Type)),
		StartDate:  startDate,
		EndDate:    endDate,
		Reason:     utils.NormalizeText(input.Reason),
	}

	if err := c.leaveService.CreateLeaveRequest(request); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "CREATE_LEAVE_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusCreated, request)
}

// ListAllLeaves godoc
// @Summary List all leave requests (Manager/Admin)
// @Tags Leaves
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/leaves [get]
func (c *LeaveController) ListAllLeaves(ctx *gin.Context) {
	page, _ := strconv.Atoi(ctx.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(ctx.DefaultQuery("limit", "10"))
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	total, err := c.leaveService.CountAllLeaveRequests()
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_LEAVES_FAILED", "failed to count leave requests")
		return
	}

	requests, err := c.leaveService.ListAllLeaveRequests(page, limit)
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_LEAVES_FAILED", "failed to fetch leave requests")
		return
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))
	if totalPages == 0 {
		totalPages = 1
	}

	ctx.JSON(http.StatusOK, gin.H{
		"success":    true,
		"data":       requests,
		"page":       page,
		"limit":      limit,
		"total":      total,
		"totalPages": totalPages,
	})
}

// ListMyLeaves godoc
// @Summary List my leave requests
// @Tags Leaves
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/leaves/me [get]
func (c *LeaveController) ListMyLeaves(ctx *gin.Context) {
	userID, ok := middleware.GetAuthUserID(ctx)
	if !ok {
		utils.JSONError(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "Unauthorized")
		return
	}

	page, _ := strconv.Atoi(ctx.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(ctx.DefaultQuery("limit", "10"))
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	total, err := c.leaveService.CountMyLeaveRequests(userID)
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_LEAVES_FAILED", "failed to count leave requests")
		return
	}

	requests, err := c.leaveService.ListMyLeaveRequests(userID, page, limit)
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_LEAVES_FAILED", "failed to fetch leave requests")
		return
	}

	totalPages := int(math.Ceil(float64(total) / float64(limit)))
	if totalPages == 0 {
		totalPages = 1
	}

	ctx.JSON(http.StatusOK, gin.H{
		"success":    true,
		"data":       requests,
		"page":       page,
		"limit":      limit,
		"total":      total,
		"totalPages": totalPages,
	})
}

// ListPendingLeaves godoc
// @Summary List pending leave requests (Manager/Admin)
// @Tags Leaves
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/leaves/pending [get]
func (c *LeaveController) ListPendingLeaves(ctx *gin.Context) {
	requests, err := c.leaveService.ListPendingRequests()
	if err != nil {
		utils.JSONError(ctx, http.StatusInternalServerError, "LIST_PENDING_FAILED", "failed to fetch pending leave requests")
		return
	}

	utils.JSONSuccess(ctx, http.StatusOK, requests)
}

// ReviewLeave godoc
// @Summary Approve or reject leave request (Manager/Admin)
// @Tags Leaves
// @Accept json
// @Produce json
// @Param id path int true "Leave request ID"
// @Param request body ReviewLeaveRequest true "Review payload"
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/leaves/{id}/review [patch]
func (c *LeaveController) ReviewLeave(ctx *gin.Context) {
	userID, ok := middleware.GetAuthUserID(ctx)
	if !ok {
		utils.JSONError(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "Unauthorized")
		return
	}

	id, err := strconv.ParseUint(ctx.Param("id"), 10, 64)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "INVALID_ID", "invalid leave request id")
		return
	}

	var input ReviewLeaveRequest
	if err := ctx.ShouldBindJSON(&input); err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "VALIDATION_ERROR", utils.ValidationErrorMessage(err))
		return
	}

	updated, err := c.leaveService.ApproveOrRejectLeave(uint(id), userID, strings.ToLower(strings.TrimSpace(input.Status)), input.Comment)
	if err != nil {
		utils.JSONError(ctx, http.StatusBadRequest, "REVIEW_FAILED", err.Error())
		return
	}

	utils.JSONSuccess(ctx, http.StatusOK, updated)
}
