package com.filenest.service;

import com.filenest.dto.AuditLogResponse;
import com.filenest.entity.AuditLog;
import com.filenest.entity.User;
import com.filenest.repository.AuditLogRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public void logAction(User user, String action, String details) {

        AuditLog auditLog = AuditLog.builder()
                .action(action)
                .details(details)
                .performedBy(user)
                .createdAt(LocalDateTime.now())
                .build();

        auditLogRepository.save(auditLog);
    }

    public List<AuditLogResponse> getMyLogs(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return auditLogRepository.findByPerformedByOrderByCreatedAtDesc(user)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<AuditLogResponse> getAllLogs() {

        return auditLogRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private AuditLogResponse mapToResponse(AuditLog log) {

        return new AuditLogResponse(
                log.getId(),
                log.getAction(),
                log.getDetails(),
                log.getPerformedBy().getEmail(),
                log.getCreatedAt()
        );
    }
}