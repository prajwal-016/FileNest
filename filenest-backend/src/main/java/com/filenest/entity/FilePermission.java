package com.filenest.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "file_permissions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FilePermission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "file_id")
    private FileEntity file;

    @ManyToOne(optional = false)
    @JoinColumn(name = "shared_with_user_id")
    private User sharedWith;

    @ManyToOne(optional = false)
    @JoinColumn(name = "shared_by_user_id")
    private User sharedBy;

    @Enumerated(EnumType.STRING)
    private PermissionType permissionType;

    private LocalDateTime createdAt;
}