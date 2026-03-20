package utils

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func JSONSuccess(c *gin.Context, statusCode int, data interface{}) {
	c.JSON(statusCode, gin.H{
		"success": true,
		"data":    data,
	})
}

func JSONError(c *gin.Context, statusCode int, code, message string) {
	c.AbortWithStatusJSON(statusCode, gin.H{
		"success": false,
		"error": gin.H{
			"code":    code,
			"message": message,
		},
	})
}

func AbortWithError(c *gin.Context, err error) {
	if appErr, ok := err.(*AppError); ok {
		JSONError(c, appErr.StatusCode, appErr.Code, appErr.Message)
		return
	}
	JSONError(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Something went wrong")
}
