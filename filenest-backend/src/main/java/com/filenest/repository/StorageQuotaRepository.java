package com.filenest.repository;

import com.filenest.entity.StorageQuota;
import com.filenest.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StorageQuotaRepository extends JpaRepository<StorageQuota, Long> {

    Optional<StorageQuota> findByUser(User user);
}