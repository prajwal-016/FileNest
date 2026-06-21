package com.filenest.controller;

import com.filenest.dto.StorageQuotaResponse;
import com.filenest.service.StorageQuotaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/storage")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class StorageQuotaController {

    private final StorageQuotaService storageQuotaService;

    @GetMapping("/my-quota")
    public ResponseEntity<StorageQuotaResponse> getMyQuota(Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(storageQuotaService.getMyQuota(email));
    }
}