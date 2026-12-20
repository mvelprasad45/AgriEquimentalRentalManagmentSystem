package com.agrirent.controller;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.service.OperatorService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/operator")
@SecurityRequirement(name = "bearerAuth")
public class OperatorController {
    private final OperatorService service;

    public OperatorController(OperatorService service) {
        this.service = service;
    }

    @GetMapping("/jobs")
    public PageResponse<BookingResponse> jobs(@RequestParam(required = false) String filter,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.jobs(filter, page, size);
    }

    @GetMapping("/jobs/{id}")
    public Map<String, Object> job(@PathVariable long id) { return service.job(id); }

    @PostMapping("/jobs/{id}/start")
    public Map<String, Object> start(@PathVariable long id, @Valid @RequestBody WorkStartRequest request) {
        return service.startJob(id, request);
    }

    @PostMapping("/jobs/{id}/complete")
    public Map<String, Object> complete(@PathVariable long id, @Valid @RequestBody WorkCompleteRequest request) {
        return service.completeJob(id, request);
    }

    @PostMapping("/jobs/{id}/photo")
    public Map<String, Object> photo(@PathVariable long id, @RequestPart("file") MultipartFile file) throws IOException {
        return service.uploadPhoto(id, file);
    }

    @PostMapping("/diesel")
    public DieselResponse addDiesel(@Valid @RequestBody OperatorDieselRequest request) { return service.addDiesel(request); }

    @GetMapping("/diesel")
    public PageResponse<DieselResponse> diesel(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.diesel(page, size); }

    @PostMapping("/breakdowns")
    public MaintenanceResponse reportBreakdown(@Valid @RequestBody BreakdownRequest request) {
        return service.reportBreakdown(request);
    }

    @GetMapping("/breakdowns")
    public PageResponse<MaintenanceResponse> breakdowns(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.breakdowns(page, size); }

    @GetMapping("/working-hours")
    public Map<String, Object> workingHours(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.workingHours(from, to);
    }

    @GetMapping("/earnings")
    public Map<String, Object> earnings() { return service.earnings(); }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() { return service.dashboard(); }
}
