package com.filenest.repository;

import com.filenest.entity.AuditLog;
import com.filenest.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByPerformedByOrderByCreatedAtDesc(User user);

    List<AuditLog> findAllByOrderByCreatedAtDesc();
}