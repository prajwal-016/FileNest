package com.filenest.controller;

import com.filenest.dto.ShareFileRequest;
import com.filenest.dto.SharedFileResponse;
import com.filenest.service.FileSharingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileSharingController {

    private final FileSharingService fileSharingService;

    @PostMapping("/{fileId}/share")
    public ResponseEntity<SharedFileResponse> shareFile(
            @PathVariable Long fileId,
            @Valid @RequestBody ShareFileRequest request,
            Authentication authentication) {
        String ownerEmail = authentication.getName();

        return ResponseEntity.ok(
                fileSharingService.shareFile(fileId, request, ownerEmail));
    }

    @GetMapping("/shared-with-me")
    public ResponseEntity<List<SharedFileResponse>> getFilesSharedWithMe(
            Authentication authentication) {
        String email = authentication.getName();

        return ResponseEntity.ok(
                fileSharingService.getFilesSharedWithMe(email));
    }

    @GetMapping("/shared-by-me")
    public ResponseEntity<List<SharedFileResponse>> getFilesSharedByMe(
            Authentication authentication) {
        String email = authentication.getName();

        return ResponseEntity.ok(
                fileSharingService.getFilesSharedByMe(email));
    }

    @DeleteMapping("/permissions/{permissionId}")
    public ResponseEntity<String> revokeAccess(
            @PathVariable Long permissionId,
            Authentication authentication) {

        String ownerEmail = authentication.getName();

        return ResponseEntity.ok(fileSharingService.revokeAccess(permissionId, ownerEmail));
    }
}