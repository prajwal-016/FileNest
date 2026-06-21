package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Setter
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String fullName;
    private String email;
    private boolean active;
    private LocalDateTime createdAt;
    private Set<String> roles;
    private Double quotaLimitMB;
}