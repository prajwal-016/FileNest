package com.filenest.service;

import com.filenest.dto.ShareFileRequest;
import com.filenest.dto.SharedFileResponse;
import com.filenest.entity.*;
import com.filenest.repository.FilePermissionRepository;
import com.filenest.repository.FileRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileSharingService {

        private final FilePermissionRepository filePermissionRepository;
        private final FileRepository fileRepository;
        private final UserRepository userRepository;
        private final AuditLogService auditLogService;

        public SharedFileResponse shareFile(Long fileId, ShareFileRequest request, String ownerEmail) {

                User owner = userRepository.findByEmail(ownerEmail)
                                .orElseThrow(() -> new RuntimeException("Owner not found"));

                User sharedWith = userRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new RuntimeException("User to share with not found"));

                FileEntity file = fileRepository.findById(fileId)
                                .orElseThrow(() -> new RuntimeException("File not found"));

                if (!file.getUploadedBy().getId().equals(owner.getId())) {
                        throw new RuntimeException("You can share only your own files");
                }

                if (owner.getId().equals(sharedWith.getId())) {
                        throw new RuntimeException("You cannot share file with yourself");
                }

                if (filePermissionRepository.existsByFileAndSharedWith(file, sharedWith)) {
                        throw new RuntimeException("File already shared with this user");
                }

                PermissionType permissionType = request.getPermissionType();

                if (permissionType == null) {
                        permissionType = PermissionType.VIEW;
                }

                FilePermission permission = FilePermission.builder()
                                .file(file)
                                .sharedBy(owner)
                                .sharedWith(sharedWith)
                                .permissionType(permissionType)
                                .createdAt(LocalDateTime.now())
                                .build();

                FilePermission savedPermission = filePermissionRepository.save(permission);

                auditLogService.logAction(
                                owner,
                                "SHARE_FILE",
                                "Shared file '" + file.getOriginalFileName() + "' with " + sharedWith.getEmail());

                return mapToResponse(savedPermission);
        }

        public List<SharedFileResponse> getFilesSharedWithMe(String email) {

                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                return filePermissionRepository.findBySharedWithOrderByCreatedAtDesc(user)
                                .stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        public List<SharedFileResponse> getFilesSharedByMe(String email) {

                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                return filePermissionRepository.findBySharedByOrderByCreatedAtDesc(user)
                                .stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        private SharedFileResponse mapToResponse(FilePermission permission) {

                FileEntity file = permission.getFile();

                // return new SharedFileResponse(
                // permission.getId(),
                // file.getId(),
                // file.getOriginalFileName(),
                // file.getFileType(),
                // file.getFileSize(),
                // permission.getSharedBy().getEmail(),
                // permission.getSharedWith().getEmail(),
                // permission.getPermissionType(),
                // permission.getCreatedAt()
                // );
                // }
                return new SharedFileResponse(
                                permission.getId(),
                                file.getId(),
                                file.getOriginalFileName(),
                                file.getFileType(),
                                file.getFileSize(),

                                file.getUploadedBy().getFullName(),
                                file.getUploadedBy().getEmail(),

                                permission.getSharedWith().getFullName(),
                                permission.getSharedWith().getEmail(),

                                permission.getPermissionType(),
                                permission.getCreatedAt());
        }

        public String revokeAccess(Long permissionId, String ownerEmail) {

                User owner = userRepository.findByEmail(ownerEmail)
                                .orElseThrow(() -> new RuntimeException("Owner not found"));

                FilePermission permission = filePermissionRepository
                                .findByIdAndSharedBy(permissionId, owner)
                                .orElseThrow(() -> new RuntimeException(
                                                "Permission not found or you are not allowed to revoke it"));

                filePermissionRepository.delete(permission);

                auditLogService.logAction(
                                owner,
                                "REVOKE_FILE_ACCESS",
                                "Revoked access for file: " + permission.getFile().getOriginalFileName());

                return "File access revoked successfully";
        }
}