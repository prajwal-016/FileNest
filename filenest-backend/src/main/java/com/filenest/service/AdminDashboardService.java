package com.filenest.service;

import com.filenest.dto.AdminDashboardResponse;
import com.filenest.repository.FilePermissionRepository;
import com.filenest.repository.FileRepository;
import com.filenest.repository.FolderRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final FileRepository fileRepository;
    private final FolderRepository folderRepository;
    private final FilePermissionRepository filePermissionRepository;

    public AdminDashboardResponse getDashboardStats() {

        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByActiveTrue();
        long inactiveUsers = userRepository.countByActiveFalse();

        long totalFiles = fileRepository.count();
        long totalFolders = folderRepository.count();
        long totalSharedFiles = filePermissionRepository.count();

        long totalStorageUsed = fileRepository.findAll()
                .stream()
                .mapToLong(file -> file.getFileSize() == null ? 0 : file.getFileSize())
                .sum();

        double totalStorageUsedMB = totalStorageUsed / (1024.0 * 1024.0);

        return new AdminDashboardResponse(
                totalUsers,
                activeUsers,
                inactiveUsers,
                totalFiles,
                totalFolders,
                totalSharedFiles,
                totalStorageUsed,
                totalStorageUsedMB
        );
    }
}