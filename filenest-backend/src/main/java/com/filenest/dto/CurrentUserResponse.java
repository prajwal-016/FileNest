package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
@AllArgsConstructor
public class CurrentUserResponse {

    private Long id;
    private String email;
    private String fullName;
    private Set<String> roles;
}