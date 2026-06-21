package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import jakarta.validation.constraints.NotNull;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GenerateShareLinkRequest {

    @NotNull(message = "File ID is required")
    private Long fileId;

    private Integer durationHours; // Optional, can default to 24
}
