package org.artservice.art.controller;

import org.artservice.art.dto.UserDTO;
import org.artservice.art.model.User;
import org.artservice.art.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String sortOrder) {
        
        List<User> users;
        
        if (search != null && !search.isEmpty()) {
            users = userRepository.findAll().stream()
                    .filter(u -> u.getName().toLowerCase().contains(search.toLowerCase()) ||
                               u.getEmail().toLowerCase().contains(search.toLowerCase()) ||
                               u.getRole().toLowerCase().contains(search.toLowerCase()))
                    .collect(Collectors.toList());
        } else {
            users = userRepository.findAll();
        }
        
        if (sortBy != null && !sortBy.isEmpty()) {
            Sort.Direction direction = sortOrder.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
            switch (sortBy.toLowerCase()) {
                case "name":
                    users.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getName().compareTo(b.getName()) : b.getName().compareTo(a.getName()));
                    break;
                case "email":
                    users.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getEmail().compareTo(b.getEmail()) : b.getEmail().compareTo(a.getEmail()));
                    break;
                case "role":
                    users.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getRole().compareTo(b.getRole()) : b.getRole().compareTo(a.getRole()));
                    break;
                case "dateregistered":
                    users.sort((a, b) -> direction == Sort.Direction.ASC ? 
                        a.getDateRegistered().compareTo(b.getDateRegistered()) : 
                        b.getDateRegistered().compareTo(a.getDateRegistered()));
                    break;
            }
        }
        
        List<UserDTO> userDTOs = users.stream().map(this::convertToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(userDTOs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        return ResponseEntity.ok(convertToDTO(user));
    }

    @PostMapping
    public ResponseEntity<UserDTO> createUser(@RequestBody User user) {
        if (user.getDateRegistered() == null) {
            user.setDateRegistered(LocalDateTime.now());
        }
        User savedUser = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(savedUser));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = auth.getName();
        User currentUser = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        
        // PARTICIPANT может обновлять только свой профиль
        if (currentUser.getRole().equals("PARTICIPANT") && !user.getId().equals(currentUser.getId())) {
            throw new RuntimeException("Вы можете редактировать только свой профиль");
        }
        
        // PARTICIPANT не может менять роль
        if (currentUser.getRole().equals("PARTICIPANT")) {
            user.setName(userDetails.getName());
            user.setEmail(userDetails.getEmail());
            // Роль не меняем для PARTICIPANT
        } else {
            // ORGANIZER и ADMIN могут менять все поля
            user.setName(userDetails.getName());
            user.setEmail(userDetails.getEmail());
            user.setRole(userDetails.getRole());
        }
        
        // Обновление пароля (если передан)
        if (userDetails.getPasswordHash() != null && !userDetails.getPasswordHash().isEmpty()) {
            // Хешируем пароль перед сохранением
            user.setPasswordHash(passwordEncoder.encode(userDetails.getPasswordHash()));
        }
        
        User updatedUser = userRepository.save(user);
        return ResponseEntity.ok(convertToDTO(updatedUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        userRepository.delete(user);
        return ResponseEntity.ok().build();
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setDateRegistered(user.getDateRegistered());
        return dto;
    }
}

