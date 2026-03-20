package models

import (
	"time"

	"gorm.io/gorm"
)

const (
	LeaveStatusPending  = "pending"
	LeaveStatusApproved = "approved"
	LeaveStatusRejected = "rejected"
)

type LeaveRequest struct {
	ID            uint       `gorm:"primaryKey" json:"id"`
	EmployeeID    uint       `gorm:"not null;index" json:"employee_id"`
	Employee      Employee   `gorm:"constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"employee"`
	Type          string     `gorm:"size:20;not null;index" json:"type"`
	StartDate     time.Time  `gorm:"type:date;not null;index" json:"start_date"`
	EndDate       time.Time  `gorm:"type:date;not null;index" json:"end_date"`
	Reason        string     `gorm:"type:text;not null" json:"reason"`
	Status        string     `gorm:"size:20;not null;default:pending;index" json:"status"`
	ReviewComment string     `gorm:"type:text" json:"review_comment,omitempty"`
	ReviewedByID  *uint      `gorm:"index" json:"reviewed_by_id,omitempty"`
	ReviewedBy    *Employee  `gorm:"foreignKey:ReviewedByID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"reviewed_by,omitempty"`
	ReviewedAt    *time.Time `json:"reviewed_at,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

func (l *LeaveRequest) BeforeCreate(tx *gorm.DB) error {
	if l.Status == "" {
		l.Status = LeaveStatusPending
	}
	return nil
}
