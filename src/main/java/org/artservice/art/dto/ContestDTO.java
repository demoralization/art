package org.artservice.art.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ContestDTO {
    private Long id;
    private String title;
    private String description;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Long organizerId;
    private String organizerName;
}

