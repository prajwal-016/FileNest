package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class AuditLogResponse {

    private Long id;
    private String action;
    private String details;
    private String performedByEmail;
    private LocalDateTime createdAt;
}