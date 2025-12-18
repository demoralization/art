package org.artservice.art.controller;

import org.artservice.art.dto.ApplicationDTO;
import org.artservice.art.model.Application;
import org.artservice.art.model.Contest;
import org.artservice.art.model.User;
import org.artservice.art.repository.ApplicationRepository;
import org.artservice.art.repository.ContestRepository;
import org.artservice.art.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private ContestRepository contestRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<ApplicationDTO>> getAllApplications(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String sortOrder) {
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = auth.getName();
        User currentUser = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        
        List<Application> applications;
        
        // PARTICIPANT видит только свои заявки
        if (currentUser.getRole().equals("PARTICIPANT")) {
            applications = applicationRepository.findAll().stream()
                    .filter(a -> a.getUser().getId().equals(currentUser.getId()))
                    .collect(Collectors.toList());
        } else {
            applications = applicationRepository.findAll();
        }
        
        if (search != null && !search.isEmpty()) {
            applications = applications.stream()
                    .filter(a -> a.getStatus().toLowerCase().contains(search.toLowerCase()) ||
                               a.getArtworkLink().toLowerCase().contains(search.toLowerCase()) ||
                               a.getContest().getTitle().toLowerCase().contains(search.toLowerCase()) ||
                               a.getUser().getName().toLowerCase().contains(search.toLowerCase()))
                    .collect(Collectors.toList());
        }
        
        if (sortBy != null && !sortBy.isEmpty()) {
            Sort.Direction direction = sortOrder.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
            switch (sortBy.toLowerCase()) {
                case "status":
                    applications.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getStatus().compareTo(b.getStatus()) : b.getStatus().compareTo(a.getStatus()));
                    break;
                case "contest":
                    applications.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getContest().getTitle().compareTo(b.getContest().getTitle()) : 
                        b.getContest().getTitle().compareTo(a.getContest().getTitle()));
                    break;
                case "user":
                    applications.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getUser().getName().compareTo(b.getUser().getName()) : 
                        b.getUser().getName().compareTo(a.getUser().getName()));
                    break;
            }
        }
        
        List<ApplicationDTO> applicationDTOs = applications.stream().map(this::convertToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(applicationDTOs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApplicationDTO> getApplicationById(@PathVariable Long id) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Заявка не найдена"));
        return ResponseEntity.ok(convertToDTO(application));
    }

    @PostMapping
    public ResponseEntity<?> createApplication(@RequestBody Application application) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String userEmail = auth.getName();
            User currentUser = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

            // Валидация ссылки на работу
            if (application.getArtworkLink() == null || application.getArtworkLink().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Ссылка на работу обязательна"));
            }
            
            String artworkLink = application.getArtworkLink().trim();
            if (!artworkLink.startsWith("http://") && !artworkLink.startsWith("https://")) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Ссылка должна начинаться с http:// или https://"));
            }

            if (application.getContest() == null || application.getContest().getId() == null) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Конкурс не выбран"));
            }
            
            Contest contest = contestRepository.findById(application.getContest().getId())
                    .orElseThrow(() -> new RuntimeException("Конкурс не найден"));
            application.setContest(contest);

            // PARTICIPANT может создавать только свои заявки
            if (currentUser.getRole().equals("PARTICIPANT")) {
                application.setUser(currentUser);
                application.setStatus("PENDING"); // PARTICIPANT может создавать только со статусом PENDING
            } else if (application.getUser() != null && application.getUser().getId() != null) {
                User user = userRepository.findById(application.getUser().getId())
                        .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
                application.setUser(user);
            } else {
                application.setUser(currentUser);
            }
            
            // Устанавливаем дату создания
            if (application.getCreatedDate() == null) {
                application.setCreatedDate(java.time.LocalDateTime.now());
            }
            
            application.setArtworkLink(artworkLink);

            Application savedApplication = applicationRepository.save(application);
            return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(savedApplication));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Внутренняя ошибка сервера: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    public ResponseEntity<ApplicationDTO> updateApplication(@PathVariable Long id, @RequestBody Application applicationDetails) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Заявка не найдена"));
        
        application.setArtworkLink(applicationDetails.getArtworkLink());
        application.setStatus(applicationDetails.getStatus());
        
        if (applicationDetails.getContest() != null && applicationDetails.getContest().getId() != null) {
            Contest contest = contestRepository.findById(applicationDetails.getContest().getId())
                    .orElseThrow(() -> new RuntimeException("Конкурс не найден"));
            application.setContest(contest);
        }

        // Участника нельзя менять
        // application.setUser остается прежним
        
        Application updatedApplication = applicationRepository.save(application);
        return ResponseEntity.ok(convertToDTO(updatedApplication));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    public ResponseEntity<?> deleteApplication(@PathVariable Long id) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Заявка не найдена"));
        applicationRepository.delete(application);
        return ResponseEntity.ok().build();
    }

    private ApplicationDTO convertToDTO(Application application) {
        ApplicationDTO dto = new ApplicationDTO();
        dto.setId(application.getId());
        dto.setContestId(application.getContest().getId());
        dto.setContestTitle(application.getContest().getTitle());
        dto.setUserId(application.getUser().getId());
        dto.setUserName(application.getUser().getName());
        dto.setArtworkLink(application.getArtworkLink());
        dto.setStatus(application.getStatus());
        dto.setCreatedDate(application.getCreatedDate());
        return dto;
    }
}

