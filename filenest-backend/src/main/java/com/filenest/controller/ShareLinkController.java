package com.filenest.controller;

import com.filenest.dto.GenerateShareLinkRequest;
import com.filenest.dto.ShareLinkResponse;
import com.filenest.service.ShareLinkService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/share-links")
@RequiredArgsConstructor
@CrossOrigin(origins = "${app.frontend-base-url}")
public class ShareLinkController {

    private final ShareLinkService shareLinkService;

    @PostMapping
    public ResponseEntity<ShareLinkResponse> generateShareLink(
            @Valid @RequestBody GenerateShareLinkRequest request,
            Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(shareLinkService.generateShareLink(request, email));
    }

    @GetMapping
    public ResponseEntity<List<ShareLinkResponse>> getMyShareLinks(
            Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(shareLinkService.getMyShareLinks(email));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteShareLink(
            @PathVariable Long id,
            Authentication authentication) {
        String email = authentication.getName();
        shareLinkService.deleteShareLink(id, email);
        return ResponseEntity.ok("Share link revoked successfully");
    }
}
