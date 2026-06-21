package com.filenest.config;

import com.filenest.entity.Role;
import com.filenest.entity.User;
import com.filenest.repository.RoleRepository;
import com.filenest.repository.UserRepository;
import com.filenest.service.StorageQuotaService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final StorageQuotaService storageQuotaService;

    @Override
    public void run(String... args) {

        Role adminRole = createRoleIfNotExists("ADMIN");
        createRoleIfNotExists("MANAGER");
        createRoleIfNotExists("EMPLOYEE");
        createRoleIfNotExists("VIEWER");

        if (!userRepository.existsByEmail("admin@filenest.com")) {

            User admin = User.builder()
                    .fullName("FileNest Admin")
                    .email("admin@filenest.com")
                    .password(passwordEncoder.encode("admin123"))
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .roles(Set.of(adminRole))
                    .build();

            User savedAdmin = userRepository.save(admin);
            storageQuotaService.createDefaultQuota(savedAdmin);

            System.out.println("Default admin created successfully!");
        }
    }

    private Role createRoleIfNotExists(String roleName) {
        return roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(
                        Role.builder()
                                .name(roleName)
                                .build()
                ));
    }
}