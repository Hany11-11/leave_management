package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/hariram/leave-management/config"
	"github.com/hariram/leave-management/internal/controllers"
	"github.com/hariram/leave-management/internal/middleware"
	"github.com/hariram/leave-management/internal/repositories"
	"github.com/hariram/leave-management/internal/services"
	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found. Using environment variables from the system")
	}

	config.ConnectDB()
	config.AutoMigrate()

	employeeRepo := repositories.NewEmployeeRepository(config.DB)
	leaveRepo := repositories.NewLeaveRepository(config.DB)

	employeeService := services.NewEmployeeService(employeeRepo)
	authService := services.NewAuthService(employeeRepo)
	leaveService := services.NewLeaveService(leaveRepo, employeeRepo)
	dashboardService := services.NewDashboardService(employeeRepo, leaveRepo)

	authController := controllers.NewAuthController(authService)
	employeeController := controllers.NewEmployeeController(employeeService)
	leaveController := controllers.NewLeaveController(leaveService)
	dashboardController := controllers.NewDashboardController(dashboardService)

	router := gin.New()
	router.Use(gin.Logger())
	router.Use(gin.Recovery())
	router.Use(middleware.CORSMiddleware())
	router.Use(middleware.ErrorMiddleware())

	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	v1 := router.Group("/api/v1")
	authController.RegisterRoutes(v1)

	protected := v1.Group("")
	protected.Use(middleware.AuthMiddleware())
	employeeController.RegisterRoutes(protected)
	leaveController.RegisterRoutes(protected)
	dashboardController.RegisterRoutes(protected)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	if err := router.Run(":" + port); err != nil {
		log.Fatal("failed to start server: ", err)
	}
}
