package org.artservice.art.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ApplicationDTO {
    private Long id;
    private Long contestId;
    private String contestTitle;
    private Long userId;
    private String userName;
    private String artworkLink;
    private String status;
    private LocalDateTime createdDate;
}

