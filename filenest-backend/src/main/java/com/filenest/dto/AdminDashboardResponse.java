package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AdminDashboardResponse {

    private long totalUsers;
    private long activeUsers;
    private long inactiveUsers;

    private long totalFiles;
    private long totalFolders;
    private long totalSharedFiles;

    private long totalStorageUsed;
    private double totalStorageUsedMB;
}