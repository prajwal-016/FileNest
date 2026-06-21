package com.filenest.controller;

import com.filenest.dto.FolderRequest;
import com.filenest.dto.FolderResponse;
import com.filenest.service.FolderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/folders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class FolderController {

    private final FolderService folderService;

    @PostMapping
    public ResponseEntity<FolderResponse> createFolder(
            @Valid @RequestBody FolderRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(folderService.createFolder(request, email));
    }

    @GetMapping
    public ResponseEntity<List<FolderResponse>> getMyFolders(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(folderService.getMyFolders(email));
    }

    @PutMapping("/{folderId}")
    public ResponseEntity<FolderResponse> updateFolder(
            @PathVariable Long folderId,
            @RequestBody FolderRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(folderService.updateFolder(folderId, request, email));
    }

    @DeleteMapping("/{folderId}")
    public ResponseEntity<String> deleteFolder(
            @PathVariable Long folderId,
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(folderService.deleteFolder(folderId, email));
    }
}