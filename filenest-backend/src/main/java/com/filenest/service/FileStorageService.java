package com.filenest.service;

import com.filenest.dto.FileResponse;
import com.filenest.entity.FileEntity;
import com.filenest.entity.User;
import com.filenest.repository.FileRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import java.net.MalformedURLException;

import java.io.IOException;

import com.filenest.entity.Folder;
import com.filenest.repository.FolderRepository;

import com.filenest.repository.ShareLinkRepository;
import com.filenest.entity.PermissionType;
import com.filenest.repository.FilePermissionRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class FileStorageService {
    private final FileRepository fileRepository;
    private final UserRepository userRepository;
    private final FolderRepository folderRepository;
    private final StorageQuotaService storageQuotaService;
    private final AuditLogService auditLogService;
    private final FilePermissionRepository filePermissionRepository;
    private final ShareLinkRepository shareLinkRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Transactional
    public FileResponse uploadFile(MultipartFile file, String email) {

        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            String originalFileName = file.getOriginalFilename();
            if (originalFileName == null) {
                throw new RuntimeException("Original file name cannot be null");
            }
            
            // Clean path to resolve relative segments and extract the basename
            String cleanedFileName = StringUtils.cleanPath(originalFileName);
            cleanedFileName = Paths.get(cleanedFileName).getFileName().toString();

            if (cleanedFileName.contains("..") || cleanedFileName.contains("/") || cleanedFileName.contains("\\")) {
                throw new RuntimeException("Invalid file name containing path traversal characters");
            }

            java.util.Optional<FileEntity> existingFileOpt = fileRepository.findByUploadedByAndOriginalFileNameAndFolderAndInRecycleBin(user, cleanedFileName, null, false);

            long sizeDifference = file.getSize();
            if (existingFileOpt.isPresent()) {
                sizeDifference -= existingFileOpt.get().getFileSize();
            }
            if (sizeDifference > 0) {
                storageQuotaService.checkStorageLimit(user, sizeDifference);
            }

            String storedFileName = UUID.randomUUID() + "_" + cleanedFileName;

            Path userUploadPath = Paths.get(uploadDir, "user-" + user.getId());

            if (!Files.exists(userUploadPath)) {
                Files.createDirectories(userUploadPath);
            }

            Path targetPath = userUploadPath.resolve(storedFileName);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            try {
                FileEntity savedFile;
                if (existingFileOpt.isPresent()) {
                    FileEntity existingFile = existingFileOpt.get();
                    
                    // Delete old file on disk
                    try {
                        Files.deleteIfExists(Paths.get(existingFile.getFilePath()));
                    } catch (IOException cleanupEx) {
                        // ignore/fail silently
                    }
                    
                    existingFile.setStoredFileName(storedFileName);
                    existingFile.setFileSize(file.getSize());
                    existingFile.setFileType(file.getContentType());
                    existingFile.setFilePath(targetPath.toString());
                    existingFile.setUploadedAt(LocalDateTime.now());
                    
                    savedFile = fileRepository.save(existingFile);
                    if (sizeDifference > 0) {
                        storageQuotaService.increaseUsedStorage(user, sizeDifference);
                    } else if (sizeDifference < 0) {
                        storageQuotaService.decreaseUsedStorage(user, -sizeDifference);
                    }
                    auditLogService.logAction(
                            user,
                            "UPLOAD_FILE",
                            "Overwrote and updated file: " + savedFile.getOriginalFileName());
                } else {
                    FileEntity fileEntity = FileEntity.builder()
                            .originalFileName(cleanedFileName)
                            .storedFileName(storedFileName)
                            .fileType(file.getContentType())
                            .fileSize(file.getSize())
                            .filePath(targetPath.toString())
                            .uploadedAt(LocalDateTime.now())
                            .uploadedBy(user)
                            .build();
                    savedFile = fileRepository.save(fileEntity);
                    storageQuotaService.increaseUsedStorage(user, file.getSize());
                    auditLogService.logAction(
                            user,
                            "UPLOAD_FILE",
                            "Uploaded file: " + savedFile.getOriginalFileName());
                }

                return mapToFileResponse(savedFile);
            } catch (Exception e) {
                try {
                    Files.deleteIfExists(targetPath);
                } catch (IOException cleanupEx) {
                    // Fail silently to keep the original exception throwing
                }
                throw e;
            }

        } catch (Exception e) {
            throw new RuntimeException("File upload failed: " + e.getMessage());
        }
    }

    public List<FileResponse> getMyFiles(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return fileRepository.findByUploadedByAndInRecycleBin(user, false)
                .stream()
                .map(this::mapToFileResponse)
                .collect(Collectors.toList());
    }

    public List<FileResponse> searchMyFiles(String keyword, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return fileRepository.findByUploadedByAndOriginalFileNameContainingIgnoreCaseAndInRecycleBin(user, keyword, false)
                .stream()
                .map(this::mapToFileResponse)
                .collect(Collectors.toList());
    }

    public Resource downloadFile(Long fileId, String email) {

        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            FileEntity fileEntity = fileRepository.findById(fileId)
                    .orElseThrow(() -> new RuntimeException("File not found"));

            boolean isOwner = fileEntity.getUploadedBy().getId().equals(user.getId());

            boolean hasDownloadPermission = filePermissionRepository.existsByFileAndSharedWithAndPermissionType(
                    fileEntity,
                    user,
                    PermissionType.DOWNLOAD);

            if (!isOwner && !hasDownloadPermission) {
                throw new RuntimeException("You are not allowed to download this file");
            }

            Path filePath = Paths.get(fileEntity.getFilePath());

            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new RuntimeException("File not found or not readable");
            }
            auditLogService.logAction(
                    user,
                    "DOWNLOAD_FILE",
                    "Downloaded file: " + fileEntity.getOriginalFileName());

            return resource;

        } catch (MalformedURLException e) {
            throw new RuntimeException("File path error: " + e.getMessage());
        }
    }

    @Transactional
    public String deleteFile(Long fileId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        FileEntity fileEntity = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!fileEntity.getUploadedBy().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You cannot delete this file");
        }

        // Soft delete: move to recycle bin
        fileEntity.setInRecycleBin(true);
        fileEntity.setDeletedAt(LocalDateTime.now());
        fileRepository.save(fileEntity);

        auditLogService.logAction(
                user,
                "TRASH_FILE",
                "Moved file to recycle bin: " + fileEntity.getOriginalFileName());
        return "File moved to recycle bin";
    }

    @Transactional
    public FileResponse restoreFile(Long fileId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        FileEntity fileEntity = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!fileEntity.getUploadedBy().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You do not own this file");
        }

        fileEntity.setInRecycleBin(false);
        fileEntity.setDeletedAt(null);
        FileEntity restoredFile = fileRepository.save(fileEntity);

        auditLogService.logAction(
                user,
                "RESTORE_FILE",
                "Restored file from recycle bin: " + restoredFile.getOriginalFileName());

        return mapToFileResponse(restoredFile);
    }

    @Transactional
    public String deleteFilePermanently(Long fileId, String email) {
        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            FileEntity fileEntity = fileRepository.findById(fileId)
                    .orElseThrow(() -> new RuntimeException("File not found"));

            if (!fileEntity.getUploadedBy().getId().equals(user.getId())) {
                throw new RuntimeException("Access denied: You cannot delete this file");
            }

            // Revoke expiring share links first
            java.util.List<com.filenest.entity.ShareLink> shareLinks = shareLinkRepository.findByCreatedByOrderByExpiryDateDesc(user);
            for (com.filenest.entity.ShareLink link : shareLinks) {
                if (link.getFile().getId().equals(fileId)) {
                    shareLinkRepository.delete(link);
                }
            }

            // Delete file permissions first
            List<com.filenest.entity.FilePermission> filePermissions = filePermissionRepository.findByFile(fileEntity);
            filePermissionRepository.deleteAll(filePermissions);

            Path filePath = Paths.get(fileEntity.getFilePath());
            Files.deleteIfExists(filePath);

            fileRepository.delete(fileEntity);
            storageQuotaService.decreaseUsedStorage(user, fileEntity.getFileSize());
            auditLogService.logAction(
                    user,
                    "DELETE_FILE_PERMANENT",
                    "Permanently deleted file: " + fileEntity.getOriginalFileName());
            return "File permanently deleted";

        } catch (IOException e) {
            throw new RuntimeException("File delete failed: " + e.getMessage());
        }
    }

    public List<FileResponse> getRecycleBinFiles(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return fileRepository.findByUploadedByAndInRecycleBin(user, true)
                .stream()
                .map(this::mapToFileResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public String emptyRecycleBin(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<FileEntity> trashedFiles = fileRepository.findByUploadedByAndInRecycleBin(user, true);
        long deletedCount = 0;

        for (FileEntity fileEntity : trashedFiles) {
            try {
                // Revoke expiring share links first
                java.util.List<com.filenest.entity.ShareLink> shareLinks = shareLinkRepository.findByCreatedByOrderByExpiryDateDesc(user);
                for (com.filenest.entity.ShareLink link : shareLinks) {
                    if (link.getFile().getId().equals(fileEntity.getId())) {
                        shareLinkRepository.delete(link);
                    }
                }

                // Delete file permissions first
                List<com.filenest.entity.FilePermission> filePermissions = filePermissionRepository.findByFile(fileEntity);
                filePermissionRepository.deleteAll(filePermissions);

                Path filePath = Paths.get(fileEntity.getFilePath());
                Files.deleteIfExists(filePath);

                fileRepository.delete(fileEntity);
                storageQuotaService.decreaseUsedStorage(user, fileEntity.getFileSize());
                deletedCount++;
            } catch (IOException e) {
                // Fail silently to continue cleaning up other files
            }
        }

        auditLogService.logAction(
                user,
                "EMPTY_RECYCLE_BIN",
                "Permanently emptied " + deletedCount + " files from recycle bin");

        return "Recycle bin emptied successfully";
    }

    @Transactional
    public FileResponse moveFileToFolder(Long fileId, Long folderId, String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        FileEntity file = fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!file.getUploadedBy().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You do not own this file");
        }

        Folder folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder not found with id: " + folderId));

        if (!folder.getOwner().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You do not own this folder");
        }

        file.setFolder(folder);

        FileEntity updatedFile = fileRepository.save(file);
        auditLogService.logAction(
                user,
                "MOVE_FILE_TO_FOLDER",
                "Moved file '" + updatedFile.getOriginalFileName() + "' to folder '" + folder.getName() + "'");

        return mapToFileResponse(updatedFile);
    }

    public List<FileResponse> getFilesByFolder(Long folderId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Folder folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder not found"));

        if (!folder.getOwner().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You cannot view this folder");
        }

        return fileRepository.findByUploadedByAndFolderAndInRecycleBin(user, folder, false)
                .stream()
                .map(this::mapToFileResponse)
                .collect(Collectors.toList());
    }

    public FileEntity getFileEntityById(Long fileId) {

        return fileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));
    }

    private FileResponse mapToFileResponse(FileEntity fileEntity) {

        Long folderId = null;
        String folderName = null;

        if (fileEntity.getFolder() != null) {
            folderId = fileEntity.getFolder().getId();
            folderName = fileEntity.getFolder().getName();
        }

        return new FileResponse(
                fileEntity.getId(),
                fileEntity.getOriginalFileName(),
                fileEntity.getFileType(),
                fileEntity.getFileSize(),
                fileEntity.getUploadedAt(),
                folderId,
                folderName);
    }
}