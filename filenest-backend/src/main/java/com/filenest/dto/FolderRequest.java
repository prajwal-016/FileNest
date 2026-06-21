package com.filenest.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FolderRequest {

    @NotBlank(message = "Folder name is required")
    private String name;
}