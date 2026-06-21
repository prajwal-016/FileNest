package com.filenest.controller;

import com.filenest.dto.AuditLogResponse;
import com.filenest.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping("/my-logs")
    public ResponseEntity<List<AuditLogResponse>> getMyLogs(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(auditLogService.getMyLogs(email));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogResponse>> getAllLogs() {

        return ResponseEntity.ok(auditLogService.getAllLogs());
    }
}