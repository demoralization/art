package org.artservice.art.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String name;
    private String email;
    private String password; // Пароль в открытом виде для хеширования
}

