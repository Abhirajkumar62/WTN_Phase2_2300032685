package com.library.user;

import com.library.common.dto.Dtos.UserDto;
import com.library.common.dto.Requests.AdminUpdateUserRequest;
import com.library.common.dto.Requests.ChangePasswordRequest;
import com.library.common.dto.Requests.UpdateProfileRequest;
import com.library.common.entity.Role;
import com.library.common.entity.User;
import com.library.common.exception.ApiException;
import com.library.common.repository.UserRepository;
import com.library.common.security.AuthPrincipal;
import com.library.common.security.CurrentUser;
import com.library.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public ApiResponse<List<UserDto>> list(@RequestParam(defaultValue = "") String search,
                                           @RequestParam(required = false) String role) {
        CurrentUser.requireAdmin();
        Role parsed = null;
        if (role != null && !role.isBlank()) {
            try {
                parsed = Role.valueOf(role.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw ApiException.badRequest("Invalid role: " + role);
            }
        }
        return ApiResponse.ok(users.search(search.trim(), parsed).stream().map(UserDto::from).toList());
    }

    @GetMapping("/{id}")
    public ApiResponse<UserDto> get(@PathVariable Long id) {
        AuthPrincipal principal = CurrentUser.get();
        if (!principal.isAdmin() && !principal.userId().equals(id)) {
            throw ApiException.forbidden("You can only view your own profile");
        }
        return ApiResponse.ok(UserDto.from(find(id)));
    }

    @PatchMapping("/me")
    public ApiResponse<UserDto> updateMe(@RequestBody UpdateProfileRequest req) {
        User user = find(CurrentUser.get().userId());
        if (req.name() != null && !req.name().isBlank()) user.setName(req.name().trim());
        if (req.phone() != null) user.setPhone(req.phone());
        if (req.department() != null) user.setDepartment(req.department());
        return ApiResponse.ok(UserDto.from(users.save(user)), "Profile updated");
    }

    @PostMapping("/me/change-password")
    public ApiResponse<Object> changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        User user = find(CurrentUser.get().userId());
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        users.save(user);
        return ApiResponse.ok(null, "Password changed successfully");
    }

    @PatchMapping("/{id}")
    public ApiResponse<UserDto> adminUpdate(@PathVariable Long id, @RequestBody AdminUpdateUserRequest req) {
        CurrentUser.requireAdmin();
        User user = find(id);
        if (req.name() != null && !req.name().isBlank()) user.setName(req.name().trim());
        if (req.phone() != null) user.setPhone(req.phone());
        if (req.department() != null) user.setDepartment(req.department());
        if (req.role() != null && !req.role().isBlank()) {
            try {
                user.setRole(Role.valueOf(req.role().trim().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw ApiException.badRequest("Invalid role: " + req.role());
            }
        }
        if (req.isActive() != null) user.setActive(req.isActive());
        return ApiResponse.ok(UserDto.from(users.save(user)), "Member updated");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<UserDto> deactivate(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        if (CurrentUser.get().userId().equals(id)) {
            throw ApiException.badRequest("You cannot deactivate your own admin account");
        }
        User user = find(id);
        user.setActive(false);
        return ApiResponse.ok(UserDto.from(users.save(user)), "Member deactivated");
    }

    private User find(Long id) {
        return users.findById(id).orElseThrow(() -> ApiException.notFound("Member not found"));
    }
}
