package com.filenest.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StorageQuotaResponse {

    private Long quotaLimit;
    private Long usedStorage;
    private Long remainingStorage;

    private Double quotaLimitMB;
    private Double usedStorageMB;
    private Double remainingStorageMB;
}