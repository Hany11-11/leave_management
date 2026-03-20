package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hariram/leave-management/pkg/utils"
)

func ErrorMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if rec := recover(); rec != nil {
				utils.JSONError(c, http.StatusInternalServerError, "INTERNAL_ERROR", "Something went wrong")
			}
		}()

		c.Next()
	}
}
