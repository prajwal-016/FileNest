package com.filenest.repository;

import com.filenest.entity.FileEntity;
import com.filenest.entity.FilePermission;
import com.filenest.entity.PermissionType;
import com.filenest.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FilePermissionRepository extends JpaRepository<FilePermission, Long> {

    List<FilePermission> findBySharedWithOrderByCreatedAtDesc(User user);

    List<FilePermission> findBySharedByOrderByCreatedAtDesc(User user);

    Optional<FilePermission> findByFileAndSharedWith(FileEntity file, User sharedWith);


    boolean existsByFileAndSharedWith(FileEntity file, User sharedWith);

    List<FilePermission> findByFile(FileEntity file);

    boolean existsByFileAndSharedWithAndPermissionType(
            FileEntity file,
            User sharedWith,
            PermissionType permissionType);
    Optional<FilePermission> findByIdAndSharedBy(Long id, User sharedBy);

    long count();
}