package com.filenest.service;

import com.filenest.dto.GenerateShareLinkRequest;
import com.filenest.dto.ShareLinkResponse;
import com.filenest.entity.FileEntity;
import com.filenest.entity.ShareLink;
import com.filenest.entity.User;
import com.filenest.repository.FileRepository;
import com.filenest.repository.ShareLinkRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShareLinkService {

    private final ShareLinkRepository shareLinkRepository;
    private final FileRepository fileRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Value("${app.frontend-base-url}")
    private String frontendBaseUrl;

    @Transactional
    public ShareLinkResponse generateShareLink(GenerateShareLinkRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        FileEntity fileEntity = fileRepository.findById(request.getFileId())
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!fileEntity.getUploadedBy().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You do not own this file");
        }

        String token = UUID.randomUUID().toString();
        int hours = request.getDurationHours() != null ? request.getDurationHours() : 24;
        LocalDateTime expiryDate = LocalDateTime.now().plusHours(hours);

        ShareLink shareLink = ShareLink.builder()
                .token(token)
                .file(fileEntity)
                .expiryDate(expiryDate)
                .createdBy(user)
                .build();

        ShareLink savedLink = shareLinkRepository.save(shareLink);

        String shareUrl = frontendBaseUrl + "/public/download/" + token;

        auditLogService.logAction(
                user,
                "GENERATE_SHARE_LINK",
                "Generated expiring public link for file: " + fileEntity.getOriginalFileName());

        return ShareLinkResponse.builder()
                .id(savedLink.getId())
                .token(token)
                .fileId(fileEntity.getId())
                .fileName(fileEntity.getOriginalFileName())
                .expiryDate(expiryDate)
                .shareUrl(shareUrl)
                .fileSize(fileEntity.getFileSize())
                .fileType(fileEntity.getFileType())
                .build();
    }

    @Transactional(readOnly = true)
    public List<ShareLinkResponse> getMyShareLinks(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return shareLinkRepository.findByCreatedByOrderByExpiryDateDesc(user)
                .stream()
                .map(link -> ShareLinkResponse.builder()
                        .id(link.getId())
                        .token(link.getToken())
                        .fileId(link.getFile().getId())
                        .fileName(link.getFile().getOriginalFileName())
                        .expiryDate(link.getExpiryDate())
                        .shareUrl(frontendBaseUrl + "/public/download/" + link.getToken())
                        .fileSize(link.getFile().getFileSize())
                        .fileType(link.getFile().getFileType())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteShareLink(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ShareLink link = shareLinkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Share link not found"));

        if (!link.getCreatedBy().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You do not own this share link");
        }

        shareLinkRepository.delete(link);

        auditLogService.logAction(
                user,
                "REVOKE_SHARE_LINK",
                "Revoked public share link for file: " + link.getFile().getOriginalFileName());
    }

    public Resource downloadPublicFile(String token) {
        ShareLink link = shareLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Share link not found or invalid"));

        if (link.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("This share link has expired");
        }

        try {
            FileEntity fileEntity = link.getFile();
            Path filePath = Paths.get(fileEntity.getFilePath());
            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new RuntimeException("File not found on disk");
            }

            auditLogService.logAction(
                    link.getCreatedBy(),
                    "PUBLIC_DOWNLOAD",
                    "Public download of file '" + fileEntity.getOriginalFileName() + "' via expiring link");

            return resource;
        } catch (MalformedURLException e) {
            throw new RuntimeException("File path error: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public ShareLinkResponse getPublicShareLinkMetadata(String token) {
        ShareLink link = shareLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Share link not found or invalid"));

        if (link.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("This share link has expired");
        }

        return ShareLinkResponse.builder()
                .id(link.getId())
                .token(link.getToken())
                .fileId(link.getFile().getId())
                .fileName(link.getFile().getOriginalFileName())
                .expiryDate(link.getExpiryDate())
                .shareUrl(frontendBaseUrl + "/public/download/" + link.getToken())
                .fileSize(link.getFile().getFileSize())
                .fileType(link.getFile().getFileType())
                .build();
    }
}
