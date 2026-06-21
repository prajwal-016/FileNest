// package com.filenest.dto;

// import com.filenest.entity.PermissionType;
// import lombok.AllArgsConstructor;
// import lombok.Getter;
// import lombok.Setter;

// import java.time.LocalDateTime;

// @Getter
// @Setter
// @AllArgsConstructor
// public class SharedFileResponse {

//     private Long permissionId;

//     private Long fileId;
//     private String originalFileName;
//     private String fileType;
//     private Long fileSize;

//     private String sharedByEmail;
//     private String sharedWithEmail;

//     private PermissionType permissionType;
//     private LocalDateTime sharedAt;
// }
package com.filenest.dto;

import com.filenest.entity.PermissionType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class SharedFileResponse {

    private Long permissionId;

    private Long fileId;
    private String originalFileName;
    private String fileType;
    private Long fileSize;

    private String sharedByName;
    private String sharedByEmail;

    private String sharedWithName;
    private String sharedWithEmail;

    private PermissionType permissionType;
    private LocalDateTime sharedAt;
}