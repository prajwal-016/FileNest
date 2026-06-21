package com.filenest.repository;

import com.filenest.entity.Folder;
import com.filenest.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FolderRepository extends JpaRepository<Folder, Long> {

    List<Folder> findByOwner(User owner);

    List<Folder> findByOwnerOrderByCreatedAtDesc(User owner);

    Optional<Folder> findByIdAndOwner(Long id, User owner);

    boolean existsByNameAndOwner(String name, User owner);
}