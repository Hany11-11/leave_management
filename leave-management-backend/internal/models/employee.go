package models

import "time"

type Employee struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	Name           string    `gorm:"size:120;not null" json:"name"`
	Email          string    `gorm:"size:120;not null;uniqueIndex" json:"email"`
	Password       string    `gorm:"size:255;not null" json:"-"`
	Role           string    `gorm:"size:20;not null;index" json:"role"`
	ManagerID      *uint     `gorm:"index" json:"manager_id,omitempty"`
	TotalLeaveDays int       `gorm:"not null;default:20" json:"total_leave_days"`
	UsedLeaveDays  int       `gorm:"not null;default:0" json:"used_leave_days"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}
