package com.filenest.repository;

import com.filenest.entity.FileEntity;
import com.filenest.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

import com.filenest.entity.Folder;

public interface FileRepository extends JpaRepository<FileEntity, Long> {

    List<FileEntity> findByUploadedBy(User user);

    List<FileEntity> findByUploadedByAndOriginalFileNameContainingIgnoreCase(User user, String keyword);

    List<FileEntity> findByUploadedByAndFolder(User user, Folder folder);

    List<FileEntity> findByFolder(Folder folder);

    java.util.Optional<FileEntity> findByUploadedByAndOriginalFileNameAndFolder(User user, String originalFileName, Folder folder);

    List<FileEntity> findByUploadedByAndInRecycleBin(User user, boolean inRecycleBin);

    List<FileEntity> findByUploadedByAndOriginalFileNameContainingIgnoreCaseAndInRecycleBin(User user, String keyword, boolean inRecycleBin);

    List<FileEntity> findByUploadedByAndFolderAndInRecycleBin(User user, Folder folder, boolean inRecycleBin);

    List<FileEntity> findByFolderAndInRecycleBin(Folder folder, boolean inRecycleBin);

    java.util.Optional<FileEntity> findByUploadedByAndOriginalFileNameAndFolderAndInRecycleBin(User user, String originalFileName, Folder folder, boolean inRecycleBin);
}