package com.filenest.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShareLinkResponse {
    private Long id;
    private String token;
    private Long fileId;
    private String fileName;
    private LocalDateTime expiryDate;
    private String shareUrl;
    private Long fileSize;
    private String fileType;
}
