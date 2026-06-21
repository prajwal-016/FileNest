package com.filenest.service;

import com.filenest.dto.StorageQuotaResponse;
import com.filenest.entity.StorageQuota;
import com.filenest.entity.User;
import com.filenest.repository.StorageQuotaRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StorageQuotaService {

    private final StorageQuotaRepository storageQuotaRepository;
    private final UserRepository userRepository;

    private static final long DEFAULT_QUOTA = 100L * 1024 * 1024; // 100 MB

    public void createDefaultQuota(User user) {
        createQuota(user, 100.0);
    }

    public void createQuota(User user, Double quotaLimitMB) {
        long limitBytes = quotaLimitMB != null ? (long) (quotaLimitMB * 1024 * 1024) : DEFAULT_QUOTA;
        if (storageQuotaRepository.findByUser(user).isEmpty()) {
            StorageQuota quota = StorageQuota.builder()
                    .user(user)
                    .quotaLimit(limitBytes)
                    .usedStorage(0L)
                    .build();
            storageQuotaRepository.save(quota);
        }
    }

    public void updateQuotaLimit(User user, Double quotaLimitMB) {
        if (quotaLimitMB == null) return;
        StorageQuota quota = getOrCreateQuota(user);
        quota.setQuotaLimit((long) (quotaLimitMB * 1024 * 1024));
        storageQuotaRepository.save(quota);
    }

    public Double getQuotaLimitMB(User user) {
        StorageQuota quota = getOrCreateQuota(user);
        return toMB(quota.getQuotaLimit());
    }

    private StorageQuota getOrCreateQuota(User user) {
        return storageQuotaRepository.findByUser(user)
                .orElseGet(() -> {
                    StorageQuota quota = StorageQuota.builder()
                            .user(user)
                            .quotaLimit(DEFAULT_QUOTA)
                            .usedStorage(0L)
                            .build();
                    return storageQuotaRepository.save(quota);
                });
    }

    public void checkStorageLimit(User user, long newFileSize) {

        StorageQuota quota = getOrCreateQuota(user);

        if (quota.getUsedStorage() + newFileSize > quota.getQuotaLimit()) {
            throw new RuntimeException("Storage quota exceeded");
        }
    }

    public void increaseUsedStorage(User user, long fileSize) {

        StorageQuota quota = getOrCreateQuota(user);

        quota.setUsedStorage(quota.getUsedStorage() + fileSize);
        storageQuotaRepository.save(quota);
    }

    public void decreaseUsedStorage(User user, long fileSize) {

        StorageQuota quota = getOrCreateQuota(user);

        long updatedStorage = quota.getUsedStorage() - fileSize;

        if (updatedStorage < 0) {
            updatedStorage = 0;
        }

        quota.setUsedStorage(updatedStorage);
        storageQuotaRepository.save(quota);
    }

    public StorageQuotaResponse getMyQuota(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        StorageQuota quota = getOrCreateQuota(user);

        long remaining = quota.getQuotaLimit() - quota.getUsedStorage();

        return StorageQuotaResponse.builder()
                .quotaLimit(quota.getQuotaLimit())
                .usedStorage(quota.getUsedStorage())
                .remainingStorage(remaining)
                .quotaLimitMB(toMB(quota.getQuotaLimit()))
                .usedStorageMB(toMB(quota.getUsedStorage()))
                .remainingStorageMB(toMB(remaining))
                .build();
    }

    private Double toMB(Long bytes) {
        return Math.round((bytes / 1024.0 / 1024.0) * 100.0) / 100.0;
    }
}