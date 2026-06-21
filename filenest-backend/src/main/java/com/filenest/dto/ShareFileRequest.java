package com.filenest.dto;

import com.filenest.entity.PermissionType;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ShareFileRequest {

    private String email;
    private PermissionType permissionType;
}