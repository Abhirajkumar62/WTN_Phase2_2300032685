package com.library.fine;

import com.library.common.dto.Dtos.FineDto;
import com.library.common.entity.Fine;
import com.library.common.entity.FineStatus;
import com.library.common.exception.ApiException;
import com.library.common.repository.FineRepository;
import com.library.common.security.AuthPrincipal;
import com.library.common.security.CurrentUser;
import com.library.common.web.ApiResponse;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/fines")
public class FineController {

    private final FineRepository fines;

    public FineController(FineRepository fines) {
        this.fines = fines;
    }

    @GetMapping
    public ApiResponse<List<FineDto>> list(@RequestParam(required = false) String status) {
        AuthPrincipal principal = CurrentUser.get();
        List<Fine> result = principal.isAdmin()
                ? fines.findAllByOrderByCreatedAtDescIdDesc()
                : fines.findByUserIdOrderByCreatedAtDescIdDesc(principal.userId());
        if (status != null && !status.isBlank()) {
            String wanted = status.trim().toUpperCase();
            result = result.stream().filter(f -> f.getStatus().name().equals(wanted)).toList();
        }
        return ApiResponse.ok(result.stream().map(FineDto::from).toList());
    }

    @PostMapping("/{id}/pay")
    @Transactional
    public ApiResponse<FineDto> pay(@PathVariable Long id) {
        AuthPrincipal principal = CurrentUser.get();
        Fine fine = find(id);
        if (!principal.isAdmin() && !fine.getUser().getId().equals(principal.userId())) {
            throw ApiException.forbidden("You can only pay your own fines");
        }
        if (fine.getStatus() != FineStatus.UNPAID) {
            throw ApiException.badRequest("This fine is already " + fine.getStatus().name().toLowerCase());
        }
        fine.setStatus(FineStatus.PAID);
        fine.setPaidAt(LocalDateTime.now());
        return ApiResponse.ok(FineDto.from(fines.save(fine)), "Fine paid successfully");
    }

    @PatchMapping("/{id}/waive")
    @Transactional
    public ApiResponse<FineDto> waive(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Fine fine = find(id);
        if (fine.getStatus() != FineStatus.UNPAID) {
            throw ApiException.badRequest("Only unpaid fines can be waived");
        }
        fine.setStatus(FineStatus.WAIVED);
        return ApiResponse.ok(FineDto.from(fines.save(fine)), "Fine waived");
    }

    private Fine find(Long id) {
        return fines.findById(id).orElseThrow(() -> ApiException.notFound("Fine not found"));
    }
}
