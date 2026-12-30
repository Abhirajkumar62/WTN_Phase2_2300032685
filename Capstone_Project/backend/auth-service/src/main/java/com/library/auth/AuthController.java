package com.library.auth;

import com.library.common.dto.Dtos.UserDto;
import com.library.common.dto.Requests.LoginRequest;
import com.library.common.dto.Requests.RegisterRequest;
import com.library.common.entity.Role;
import com.library.common.entity.User;
import com.library.common.exception.ApiException;
import com.library.common.repository.UserRepository;
import com.library.common.security.CurrentUser;
import com.library.common.security.JwtService;
import com.library.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(@Valid @RequestBody RegisterRequest req) {
        Role role = Role.STUDENT;
        if (req.role() != null && !req.role().isBlank()) {
            try {
                role = Role.valueOf(req.role().trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw ApiException.badRequest("Role must be STUDENT or FACULTY");
            }
        }
        if (role == Role.ADMIN) {
            throw ApiException.badRequest("Admin accounts cannot be self-registered");
        }
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(role);
        user.setPhone(req.phone());
        user.setDepartment(req.department());
        user.setMemberId(req.memberId());
        user.setActive(true);
        user = users.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(authData(user), "Registration successful"));
    }

    @PostMapping("/login")
    public ApiResponse<Map<String, Object>> login(@Valid @RequestBody LoginRequest req) {
        User user = users.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Invalid email or password");
        }
        if (!user.isActive()) {
            throw ApiException.forbidden("This account has been deactivated. Please contact the librarian");
        }
        return ApiResponse.ok(authData(user), "Login successful");
    }

    @GetMapping("/me")
    public ApiResponse<UserDto> me() {
        User user = users.findById(CurrentUser.get().userId())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return ApiResponse.ok(UserDto.from(user));
    }

    private Map<String, Object> authData(User user) {
        return Map.of("token", jwtService.generateToken(user), "user", UserDto.from(user));
    }
}
