package com.filenest.service;

import com.filenest.dto.CreateUserRequest;
import com.filenest.dto.UserResponse;
import com.filenest.entity.Role;
import com.filenest.entity.User;
import com.filenest.repository.RoleRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import com.filenest.dto.UpdateUserRequest;
import jakarta.validation.*;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final StorageQuotaService storageQuotaService;
    private final AuditLogService auditLogService;

    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request, String adminEmail) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Role role = roleRepository.findByName(request.getRole().toUpperCase())
                .orElseThrow(() -> new RuntimeException("Role not found"));

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .active(true)
                .createdAt(LocalDateTime.now())
                .roles(Set.of(role))
                .build();

        User savedUser = userRepository.save(user);
        storageQuotaService.createQuota(savedUser, request.getQuotaLimitMB());

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));
        auditLogService.logAction(admin, "CREATE_USER", "Created user: " + savedUser.getEmail());

        return mapToUserResponse(savedUser);
    }

    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    public UserResponse updateUser(Long userId, UpdateUserRequest request, String adminEmail) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.getEmail().equals(request.getEmail())
                && userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Role role = roleRepository.findByName(request.getRole().toUpperCase())
                .orElseThrow(() -> new RuntimeException("Role not found"));

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setRoles(Set.of(role));

        User updatedUser = userRepository.save(user);
        
        if (request.getQuotaLimitMB() != null) {
            storageQuotaService.updateQuotaLimit(updatedUser, request.getQuotaLimitMB());
        }

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));
        auditLogService.logAction(admin, "UPDATE_USER", "Updated user: " + updatedUser.getEmail());

        return mapToUserResponse(updatedUser);
    }

    public UserResponse deactivateUser(Long userId, String adminEmail) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setActive(false);

        User updatedUser = userRepository.save(user);

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));
        auditLogService.logAction(admin, "DEACTIVATE_USER", "Deactivated user: " + updatedUser.getEmail());

        return mapToUserResponse(updatedUser);
    }

    public UserResponse activateUser(Long userId, String adminEmail) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setActive(true);

        User updatedUser = userRepository.save(user);

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));
        auditLogService.logAction(admin, "ACTIVATE_USER", "Activated user: " + updatedUser.getEmail());

        return mapToUserResponse(updatedUser);
    }

    private UserResponse mapToUserResponse(User user) {

        Set<String> roles = user.getRoles()
                .stream()
                .map(Role::getName)
                .collect(Collectors.toSet());

        Double quotaLimitMB = storageQuotaService.getQuotaLimitMB(user);

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.isActive(),
                user.getCreatedAt(),
                roles,
                quotaLimitMB);
    }
}