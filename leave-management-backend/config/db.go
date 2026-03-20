package config

import (
	"errors"
	"fmt"
	"log"
	"os"

	"github.com/hariram/leave-management/internal/models"
	"github.com/hariram/leave-management/pkg/utils"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database: ", err)
	}

	DB = db
	fmt.Println("Database connected")
}

func AutoMigrate() {
	err := DB.AutoMigrate(&models.Employee{}, &models.LeaveRequest{})
	if err != nil {
		log.Fatal("Failed to run migrations: ", err)
	}

	if err := seedData(); err != nil {
		log.Fatal("Failed to seed data: ", err)
	}
}

func seedData() error {
	seedEmployees := []models.Employee{
		{Name: "System Admin", Email: "admin@company.com", Role: "admin", TotalLeaveDays: 20, UsedLeaveDays: 0},
	}

	hash, err := utils.HashPassword("Password@123")
	if err != nil {
		return err
	}

	for i := range seedEmployees {
		var existing models.Employee
		err := DB.Where("email = ?", seedEmployees[i].Email).First(&existing).Error
		if err == nil {
			continue
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}

		seedEmployees[i].Password = hash
		if err := DB.Create(&seedEmployees[i]).Error; err != nil {
			return err
		}
	}

	return nil
}
