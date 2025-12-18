package org.artservice.art.controller;

import org.artservice.art.repository.ApplicationRepository;
import org.artservice.art.repository.ContestRepository;
import org.artservice.art.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ContestRepository contestRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalUsers = userRepository.count();
        long totalContests = contestRepository.count();
        long totalApplications = applicationRepository.count();
        
        long pendingApplications = applicationRepository.findAll().stream()
                .filter(a -> "PENDING".equals(a.getStatus()))
                .count();
        
        long approvedApplications = applicationRepository.findAll().stream()
                .filter(a -> "APPROVED".equals(a.getStatus()))
                .count();
        
        stats.put("totalUsers", totalUsers);
        stats.put("totalContests", totalContests);
        stats.put("totalApplications", totalApplications);
        stats.put("pendingApplications", pendingApplications);
        stats.put("approvedApplications", approvedApplications);
        
        // Среднее время ожидания (в днях) - разница между датой создания заявки и текущей датой для pending заявок
        // Для упрощения используем количество pending заявок как индикатор
        
        return ResponseEntity.ok(stats);
    }
}

