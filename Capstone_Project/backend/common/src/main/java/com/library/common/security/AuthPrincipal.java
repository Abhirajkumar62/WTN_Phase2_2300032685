package com.library.common.security;

import com.library.common.entity.Role;

public record AuthPrincipal(Long userId, String email, Role role) {
    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
