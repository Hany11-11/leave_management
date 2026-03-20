package utils

import (
	"fmt"

	"github.com/go-playground/validator/v10"
)

func ValidationErrorMessage(err error) string {
	if err == nil {
		return ""
	}
	if verr, ok := err.(validator.ValidationErrors); ok {
		fieldErr := verr[0]
		return fmt.Sprintf("%s failed on %s", fieldErr.Field(), fieldErr.Tag())
	}
	return err.Error()
}
