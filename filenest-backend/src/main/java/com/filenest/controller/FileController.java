package com.filenest.controller;

import com.filenest.dto.FileResponse;
import com.filenest.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

import com.filenest.entity.FileEntity;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class FileController {

    private final FileStorageService fileStorageService;

    @PostMapping("/upload")
    public ResponseEntity<FileResponse> uploadFile(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        String email = authentication.getName();

        return ResponseEntity.ok(fileStorageService.uploadFile(file, email));
    }

    @GetMapping("/my-files")
    public ResponseEntity<List<FileResponse>> getMyFiles(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(fileStorageService.getMyFiles(email));
    }

    @GetMapping("/search")
    public ResponseEntity<List<FileResponse>> searchMyFiles(
            @RequestParam String keyword,
            Authentication authentication) {
        String email = authentication.getName();

        return ResponseEntity.ok(fileStorageService.searchMyFiles(keyword, email));
    }

    @GetMapping("/download/{fileId}")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable Long fileId,
            Authentication authentication) {
        String email = authentication.getName();

        Resource resource = fileStorageService.downloadFile(fileId, email);

        FileEntity fileEntity = fileStorageService.getFileEntityById(fileId);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fileEntity.getFileType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + fileEntity.getOriginalFileName() + "\"")
                .body(resource);
    }

    @DeleteMapping("/{fileId}")
    public ResponseEntity<String> deleteFile(
            @PathVariable Long fileId,
            Authentication authentication) {
        String email = authentication.getName();

        return ResponseEntity.ok(fileStorageService.deleteFile(fileId, email));
    }

    @PutMapping("/{fileId}/folder/{folderId}")
    public ResponseEntity<FileResponse> moveFileToFolder(
            @PathVariable Long fileId,
            @PathVariable Long folderId,
            Authentication authentication) {
        String userEmail = authentication.getName();

        FileResponse response = fileStorageService.moveFileToFolder(fileId, folderId, userEmail);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/folder/{folderId}")
    public ResponseEntity<List<FileResponse>> getFilesByFolder(
            @PathVariable Long folderId,
            Authentication authentication) {
        String email = authentication.getName();

        return ResponseEntity.ok(fileStorageService.getFilesByFolder(folderId, email));
    }

    @GetMapping("/recycle-bin")
    public ResponseEntity<List<FileResponse>> getRecycleBinFiles(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(fileStorageService.getRecycleBinFiles(email));
    }

    @PutMapping("/{fileId}/restore")
    public ResponseEntity<FileResponse> restoreFile(
            @PathVariable Long fileId,
            Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(fileStorageService.restoreFile(fileId, email));
    }

    @DeleteMapping("/{fileId}/permanent")
    public ResponseEntity<String> deleteFilePermanently(
            @PathVariable Long fileId,
            Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(fileStorageService.deleteFilePermanently(fileId, email));
    }

    @DeleteMapping("/recycle-bin/empty")
    public ResponseEntity<String> emptyRecycleBin(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(fileStorageService.emptyRecycleBin(email));
    }
}