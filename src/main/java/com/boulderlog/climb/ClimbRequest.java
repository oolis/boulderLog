package com.boulderlog.climb;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record ClimbRequest(
        String name,

        @NotBlank(message = "Grade is required")
        String grade,

        @Min(value = 1, message = "Attempts must be at least 1")
        int attempts,

        boolean completed,
        String climbType
) {
}
