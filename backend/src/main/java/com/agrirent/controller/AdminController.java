package com.agrirent.controller;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.DomainEnums.*;
import com.agrirent.service.AdminService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {
    private final AdminService service;

    public AdminController(AdminService service) {
        this.service = service;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() { return service.dashboard(); }

    @GetMapping("/bookings")
    public PageResponse<BookingResponse> bookings(@RequestParam(required = false) BookingStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.bookings(status, page, size);
    }

    @PutMapping("/bookings/{id}/approve")
    public BookingResponse approve(@PathVariable long id) { return service.approve(id); }

    @PutMapping("/bookings/{id}/reject")
    public BookingResponse reject(@PathVariable long id, @Valid @RequestBody(required = false) RejectRequest request) {
        return service.reject(id, request == null ? null : request.reason());
    }

    @PutMapping("/bookings/{id}/assign")
    public BookingResponse assign(@PathVariable long id, @Valid @RequestBody AssignmentRequest request) {
        return service.assign(id, request);
    }

    @GetMapping("/equipment")
    public PageResponse<EquipmentResponse> equipment(@RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "20") int size) {
        return service.equipment(page, size);
    }

    @PostMapping("/equipment")
    public EquipmentResponse createEquipment(@Valid @RequestBody EquipmentRequest request) {
        return service.createEquipment(request);
    }

    @PutMapping("/equipment/{id}")
    public EquipmentResponse updateEquipment(@PathVariable long id, @Valid @RequestBody EquipmentRequest request) {
        return service.updateEquipment(id, request);
    }

    @PutMapping("/equipment/{id}/status")
    public EquipmentResponse updateEquipmentStatus(@PathVariable long id, @Valid @RequestBody EquipmentStatusRequest request) {
        return service.updateEquipmentStatus(id, request);
    }

    @DeleteMapping("/equipment/{id}")
    public void deleteEquipment(@PathVariable long id) { service.deleteEquipment(id); }

    @GetMapping("/equipment/availability")
    public PageResponse<EquipmentResponse> equipmentAvailability(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.equipmentAvailability(date, page, size);
    }

    @GetMapping("/operators")
    public PageResponse<OperatorResponse> operators(@RequestParam(defaultValue = "0") int page,
                                                    @RequestParam(defaultValue = "20") int size) {
        return service.operators(page, size);
    }

    @GetMapping("/operators/available")
    public PageResponse<OperatorResponse> availableOperators(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.availableOperators(date, page, size);
    }

    @PostMapping("/operators")
    public OperatorResponse createOperator(@Valid @RequestBody OperatorRequest request) {
        return service.createOperator(request);
    }

    @PutMapping("/operators/{id}")
    public OperatorResponse updateOperator(@PathVariable long id, @Valid @RequestBody OperatorRequest request) {
        return service.updateOperator(id, request);
    }

    @DeleteMapping("/operators/{id}")
    public void deleteOperator(@PathVariable long id) { service.deleteOperator(id); }

    @GetMapping("/farmers")
    public PageResponse<FarmerAdminResponse> farmers(@RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.farmers(search, page, size);
    }

    @GetMapping("/farmers/{id}/history")
    public Map<String, Object> farmerHistory(@PathVariable long id,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.farmerHistory(id, page, size);
    }

    @GetMapping("/schedule")
    public PageResponse<ScheduleResponse> schedule(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {
        return service.schedule(from, to, page, size);
    }

    @GetMapping("/payments")
    public PageResponse<BillResponse> payments(@RequestParam(required = false) BillStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.payments(status, page, size);
    }

    @PutMapping("/bills/{id}/mark-paid")
    public BillResponse markBillPaid(@PathVariable long id) { return service.markBillPaid(id); }

    @GetMapping("/tool-rentals")
    public PageResponse<ToolRentalResponse> toolRentals(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.toolRentals(page, size); }

    @PostMapping("/tool-rentals")
    public ToolRentalResponse rentTool(@Valid @RequestBody ToolRentalRequest request) { return service.rentTool(request); }

    @PutMapping("/tool-rentals/{id}/return")
    public ToolRentalResponse returnTool(@PathVariable long id, @Valid @RequestBody ToolReturnRequest request) {
        return service.returnTool(id, request);
    }

    @GetMapping("/maintenance/alerts")
    public PageResponse<EquipmentResponse> maintenanceAlerts(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.maintenanceAlerts(page, size); }

    @GetMapping("/maintenance/breakdowns")
    public PageResponse<MaintenanceResponse> breakdowns(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.breakdowns(page, size); }

    @GetMapping("/maintenance")
    public PageResponse<MaintenanceResponse> maintenance(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.maintenance(page, size); }

    @PutMapping("/maintenance/{id}/status")
    public MaintenanceResponse updateMaintenance(@PathVariable long id, @Valid @RequestBody MaintenanceStatusRequest request) {
        return service.updateMaintenance(id, request);
    }

    @PostMapping("/maintenance/service")
    public MaintenanceResponse scheduleService(@Valid @RequestBody MaintenanceRequest request) {
        return service.scheduleService(request);
    }

    @GetMapping("/inventory")
    public PageResponse<InventoryResponse> inventory(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.inventory(page, size); }

    @GetMapping("/inventory/low-stock")
    public PageResponse<InventoryResponse> lowStock(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.lowStock(page, size); }

    @PostMapping("/inventory")
    public InventoryResponse createInventory(@Valid @RequestBody InventoryRequest request) {
        return service.createInventory(request);
    }

    @PutMapping("/inventory/{id}")
    public InventoryResponse updateInventory(@PathVariable long id, @Valid @RequestBody InventoryRequest request) {
        return service.updateInventory(id, request);
    }

    @DeleteMapping("/inventory/{id}")
    public void deleteInventory(@PathVariable long id) { service.deleteInventory(id); }

    @GetMapping("/diesel")
    public PageResponse<DieselResponse> diesel(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.diesel(page, size); }

    @PostMapping("/diesel")
    public DieselResponse createDiesel(@Valid @RequestBody DieselRequest request) { return service.createDiesel(request); }

    @PutMapping("/diesel/{id}")
    public DieselResponse updateDiesel(@PathVariable long id, @Valid @RequestBody DieselRequest request) {
        return service.updateDiesel(id, request);
    }

    @DeleteMapping("/diesel/{id}")
    public void deleteDiesel(@PathVariable long id) { service.deleteDiesel(id); }

    @GetMapping("/diesel/summary")
    public Map<String, Object> dieselSummary(@RequestParam(required = false) Long equipmentId,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM") YearMonth month) {
        return service.dieselSummary(equipmentId, month);
    }

    @GetMapping("/analytics")
    public Map<String, Object> analytics() { return service.analytics(); }

    @GetMapping("/operator-payments")
    public PageResponse<OperatorPaymentResponse> operatorPayments(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) { return service.operatorPayments(page, size); }

    @PostMapping("/operator-payments/calculate")
    public OperatorPaymentResponse calculateOperatorPayment(@Valid @RequestBody OperatorPaymentCalculateRequest request) {
        return service.calculateOperatorPayment(request);
    }

    @PutMapping("/operator-payments/{id}/mark-paid")
    public OperatorPaymentResponse markOperatorPaymentPaid(@PathVariable long id) {
        return service.markOperatorPaymentPaid(id);
    }
}
