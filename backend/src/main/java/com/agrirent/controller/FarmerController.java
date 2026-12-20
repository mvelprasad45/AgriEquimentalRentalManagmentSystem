package com.agrirent.controller;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.DomainEnums.BookingStatus;
import com.agrirent.entity.DomainEnums.EquipmentType;
import com.agrirent.service.FarmerService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/farmer")
@SecurityRequirement(name = "bearerAuth")
public class FarmerController {
    private final FarmerService service;

    public FarmerController(FarmerService service) {
        this.service = service;
    }

    @GetMapping("/profile")
    public ProfileResponse profile() { return service.profile(); }

    @PutMapping("/profile")
    public ProfileResponse updateProfile(@Valid @RequestBody ProfileUpdateRequest request) { return service.updateProfile(request); }

    @GetMapping("/fields")
    public PageResponse<FieldResponse> fields(@RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "20") int size) { return service.fields(page, size); }

    @PostMapping("/fields")
    public FieldResponse createField(@Valid @RequestBody FieldRequest request) { return service.createField(request); }

    @PutMapping("/fields/{id}")
    public FieldResponse updateField(@PathVariable long id, @Valid @RequestBody FieldRequest request) { return service.updateField(id, request); }

    @DeleteMapping("/fields/{id}")
    public void deleteField(@PathVariable long id) { service.deleteField(id); }

    @GetMapping("/equipment")
    public PageResponse<EquipmentResponse> equipment(@RequestParam(required = false) EquipmentType type,
            @RequestParam(required = false) Boolean availability,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.equipment(type, availability, date, page, size);
    }

    @PostMapping("/bookings")
    public BookingCreatedResponse createBooking(@Valid @RequestBody BookingRequest request) { return service.createBooking(request); }

    @GetMapping("/bookings")
    public PageResponse<BookingResponse> bookings(@RequestParam(required = false) BookingStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.bookings(status, page, size);
    }

    @GetMapping("/bookings/{id}")
    public Map<String, Object> booking(@PathVariable long id) { return service.booking(id); }

    @PutMapping("/bookings/{id}/cancel")
    public BookingResponse cancelBooking(@PathVariable long id) { return service.cancelBooking(id); }

    @GetMapping("/bills")
    public PageResponse<BillResponse> bills(@RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "20") int size) { return service.bills(page, size); }

    @GetMapping("/bills/{id}")
    public BillResponse bill(@PathVariable long id) { return service.bill(id); }

    @PostMapping("/bills/{id}/confirm-work")
    public BillResponse confirmWork(@PathVariable long id) { return service.confirmWork(id); }

    @PostMapping("/bills/{id}/pay")
    public BillResponse pay(@PathVariable long id, @Valid @RequestBody PayRequest request) { return service.payBill(id, request); }

    @GetMapping("/payments")
    public Map<String, Object> payments(@RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "20") int size) { return service.paymentHistory(page, size); }

    @GetMapping("/tool-rentals")
    public PageResponse<ToolRentalResponse> toolRentals(@RequestParam(defaultValue = "0") int page,
                                                        @RequestParam(defaultValue = "20") int size) {
        return service.toolRentals(page, size);
    }
}
