package org.artservice.art.controller;

import org.artservice.art.dto.ContestDTO;
import org.artservice.art.model.Contest;
import org.artservice.art.model.User;
import org.artservice.art.repository.ContestRepository;
import org.artservice.art.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/contests")
public class ContestController {

    @Autowired
    private ContestRepository contestRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<ContestDTO>> getAllContests(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String sortOrder) {
        
        List<Contest> contests;
        
        if (search != null && !search.isEmpty()) {
            contests = contestRepository.findAll().stream()
                    .filter(c -> c.getTitle().toLowerCase().contains(search.toLowerCase()) ||
                               (c.getDescription() != null && c.getDescription().toLowerCase().contains(search.toLowerCase())))
                    .collect(Collectors.toList());
        } else {
            contests = contestRepository.findAll();
        }
        
        if (sortBy != null && !sortBy.isEmpty()) {
            Sort.Direction direction = sortOrder.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
            switch (sortBy.toLowerCase()) {
                case "title":
                    contests.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getTitle().compareTo(b.getTitle()) : b.getTitle().compareTo(a.getTitle()));
                    break;
                case "startdate":
                    contests.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getStartDate().compareTo(b.getStartDate()) : 
                        b.getStartDate().compareTo(a.getStartDate()));
                    break;
                case "enddate":
                    contests.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getEndDate().compareTo(b.getEndDate()) : 
                        b.getEndDate().compareTo(a.getEndDate()));
                    break;
            }
        }
        
        List<ContestDTO> contestDTOs = contests.stream().map(this::convertToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(contestDTOs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContestDTO> getContestById(@PathVariable Long id) {
        Contest contest = contestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Конкурс не найден"));
        return ResponseEntity.ok(convertToDTO(contest));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    public ResponseEntity<ContestDTO> createContest(@RequestBody Contest contest) {
        if (contest.getOrganizer() != null && contest.getOrganizer().getId() != null) {
            User organizer = userRepository.findById(contest.getOrganizer().getId())
                    .orElseThrow(() -> new RuntimeException("Организатор не найден"));
            contest.setOrganizer(organizer);
        }
        Contest savedContest = contestRepository.save(contest);
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(savedContest));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    public ResponseEntity<ContestDTO> updateContest(@PathVariable Long id, @RequestBody Contest contestDetails) {
        Contest contest = contestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Конкурс не найден"));
        
        contest.setTitle(contestDetails.getTitle());
        contest.setDescription(contestDetails.getDescription());
        contest.setStartDate(contestDetails.getStartDate());
        contest.setEndDate(contestDetails.getEndDate());
        
        if (contestDetails.getOrganizer() != null && contestDetails.getOrganizer().getId() != null) {
            User organizer = userRepository.findById(contestDetails.getOrganizer().getId())
                    .orElseThrow(() -> new RuntimeException("Организатор не найден"));
            contest.setOrganizer(organizer);
        }
        
        Contest updatedContest = contestRepository.save(contest);
        return ResponseEntity.ok(convertToDTO(updatedContest));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    public ResponseEntity<?> deleteContest(@PathVariable Long id) {
        Contest contest = contestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Конкурс не найден"));
        contestRepository.delete(contest);
        return ResponseEntity.ok().build();
    }

    private ContestDTO convertToDTO(Contest contest) {
        ContestDTO dto = new ContestDTO();
        dto.setId(contest.getId());
        dto.setTitle(contest.getTitle());
        dto.setDescription(contest.getDescription());
        dto.setStartDate(contest.getStartDate());
        dto.setEndDate(contest.getEndDate());
        dto.setOrganizerId(contest.getOrganizer().getId());
        dto.setOrganizerName(contest.getOrganizer().getName());
        return dto;
    }
}

