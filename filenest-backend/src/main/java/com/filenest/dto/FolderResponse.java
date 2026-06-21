package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class FolderResponse {

    private Long id;
    private String name;
    private LocalDateTime createdAt;
}