package com.filenest.controller;

import com.filenest.dto.ShareLinkResponse;
import com.filenest.entity.ShareLink;
import com.filenest.repository.ShareLinkRepository;
import com.filenest.service.ShareLinkService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@CrossOrigin(origins = "${app.frontend-base-url}")
public class PublicShareLinkController {

    private final ShareLinkService shareLinkService;
    private final ShareLinkRepository shareLinkRepository;

    @GetMapping("/metadata/{token}")
    public ResponseEntity<ShareLinkResponse> getPublicLinkMetadata(@PathVariable String token) {
        return ResponseEntity.ok(shareLinkService.getPublicShareLinkMetadata(token));
    }

    @GetMapping("/download/{token}")
    public ResponseEntity<Resource> downloadPublicFile(@PathVariable String token) {
        Resource resource = shareLinkService.downloadPublicFile(token);

        ShareLink link = shareLinkRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Share link not found"));

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(link.getFile().getFileType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + link.getFile().getOriginalFileName() + "\"")
                .body(resource);
    }
}
