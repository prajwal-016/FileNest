package com.filenest.service;

import com.filenest.dto.FolderRequest;
import com.filenest.dto.FolderResponse;
import com.filenest.entity.FileEntity;
import com.filenest.entity.Folder;
import com.filenest.entity.User;
import com.filenest.repository.FileRepository;
import com.filenest.repository.FolderRepository;
import com.filenest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FolderService {

    private final FolderRepository folderRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final FileRepository fileRepository;

    public FolderResponse createFolder(FolderRequest request, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (folderRepository.existsByNameAndOwner(request.getName(), user)) {
            throw new RuntimeException("Folder already exists");
        }

        Folder folder = Folder.builder()
                .name(request.getName())
                .owner(user)
                .createdAt(LocalDateTime.now())
                .build();

        Folder savedFolder = folderRepository.save(folder);
        auditLogService.logAction(
                user,
                "CREATE_FOLDER",
                "Created folder: " + savedFolder.getName());

        return mapToFolderResponse(savedFolder);
    }

    public List<FolderResponse> getMyFolders(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return folderRepository.findByOwner(user)
                .stream()
                .map(this::mapToFolderResponse)
                .collect(Collectors.toList());
    }

    public FolderResponse updateFolder(Long folderId, FolderRequest request, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Folder folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder not found"));

        if (!folder.getOwner().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: You cannot update this folder");
        }

        if (!folder.getName().equals(request.getName())
                && folderRepository.existsByNameAndOwner(request.getName(), user)) {
            throw new RuntimeException("Folder already exists");
        }
        String oldName = folder.getName();

        folder.setName(request.getName());
        Folder updatedFolder = folderRepository.save(folder);
        auditLogService.logAction(
                user,
                "UPDATE_FOLDER",
                "Renamed folder from '" + oldName + "' to '" + updatedFolder.getName() + "'");

        return mapToFolderResponse(updatedFolder);
    }

    // public String deleteFolder(Long folderId, String email) {

    // User user = userRepository.findByEmail(email)
    // .orElseThrow(() -> new RuntimeException("User not found"));

    // Folder folder = folderRepository.findById(folderId)
    // .orElseThrow(() -> new RuntimeException("Folder not found"));

    // if (!folder.getOwner().getId().equals(user.getId())) {
    // throw new RuntimeException("Access denied: You cannot delete this folder");
    // }
    // String folderName = folder.getName();
    // folderRepository.delete(folder);
    // auditLogService.logAction(
    // user,
    // "DELETE_FOLDER",
    // "Deleted folder: " + folderName);
    // return "Folder deleted successfully";
    // }
    public String deleteFolder(Long folderId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Folder folder = folderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder not found"));

        if (!folder.getOwner().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to delete this folder");
        }

        List<FileEntity> filesInsideFolder = fileRepository.findByFolder(folder);

        for (FileEntity file : filesInsideFolder) {
            file.setFolder(null);
        }

        fileRepository.saveAll(filesInsideFolder);
        folderRepository.delete(folder);

        auditLogService.logAction(
                user,
                "DELETE_FOLDER",
                "Deleted folder: " + folder.getName());

        return "Folder deleted successfully";
    }

    private FolderResponse mapToFolderResponse(Folder folder) {

        return new FolderResponse(
                folder.getId(),
                folder.getName(),
                folder.getCreatedAt());
    }
}