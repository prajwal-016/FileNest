package com.filenest.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "storage_quota")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StorageQuota {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // total allowed storage in bytes
    @Column(nullable = false)
    private Long quotaLimit;

    // used storage in bytes
    @Column(nullable = false)
    private Long usedStorage;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;
}