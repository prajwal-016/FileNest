package com.filenest.controller;
 
import com.filenest.dto.CreateUserRequest;
import com.filenest.dto.UserResponse;
import com.filenest.service.AdminUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
 
import java.util.List;
 
import com.filenest.dto.UpdateUserRequest;
 
@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {
 
    private final AdminUserService adminUserService;
 
    @PostMapping
    public ResponseEntity<UserResponse> createUser(
            @Valid @RequestBody CreateUserRequest request,
            Authentication authentication) {
        String adminEmail = authentication.getName();
        return ResponseEntity.ok(adminUserService.createUser(request, adminEmail));
    }
 
    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(adminUserService.getAllUsers());
    }
 
    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request,
            Authentication authentication) {
        String adminEmail = authentication.getName();
        return ResponseEntity.ok(adminUserService.updateUser(id, request, adminEmail));
    }
 
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<UserResponse> deactivateUser(
            @PathVariable Long id,
            Authentication authentication) {
        String adminEmail = authentication.getName();
        return ResponseEntity.ok(adminUserService.deactivateUser(id, adminEmail));
    }
 
    @PatchMapping("/{id}/activate")
    public ResponseEntity<UserResponse> activateUser(
            @PathVariable Long id,
            Authentication authentication) {
        String adminEmail = authentication.getName();
        return ResponseEntity.ok(adminUserService.activateUser(id, adminEmail));
    }
}