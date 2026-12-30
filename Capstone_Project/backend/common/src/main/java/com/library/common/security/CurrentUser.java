package com.library.common.security;

import com.library.common.exception.ApiException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class CurrentUser {

    private CurrentUser() {
    }

    public static AuthPrincipal get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof AuthPrincipal principal)) {
            throw ApiException.unauthorized("Unauthorized - please login");
        }
        return principal;
    }

    public static void requireAdmin() {
        if (!get().isAdmin()) {
            throw ApiException.forbidden("Only the librarian (admin) can perform this action");
        }
    }
}
