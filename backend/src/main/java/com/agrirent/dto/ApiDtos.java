package com.agrirent.dto;

import com.agrirent.entity.DomainEnums.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {}

    public record LoginRequest(@NotBlank String identifier, @NotBlank String password, @NotNull Role role) {}
    public record RegisterRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Pattern(regexp = "^(?:\\+?91[ -]?)?[6-9][0-9]{9}$") String phone,
            @NotBlank @Size(max = 100) String village,
            @NotNull @Positive Double landAcres,
            @NotBlank @Size(max = 100) String cropType,
            @NotNull Language preferredLanguage,
            @NotBlank @Size(min = 8, max = 72) String password) {}
    public record UserResponse(Long id, String name, Role role, String phone, String email) {}
    public record AuthResponse(String token, UserResponse user) {}

    public record ProfileResponse(Long id, Long userId, String name, String phone, String email,
                                  String village, Language preferredLanguage) {}
    public record FarmerAdminResponse(Long id, Long userId, String name, String phone, String email,
                                      String village, Language preferredLanguage) {}
    public record ProfileUpdateRequest(@NotBlank @Size(max = 120) String name,
                                       @NotBlank @Size(max = 100) String village,
                                       @NotNull Language preferredLanguage) {}
    public record FieldRequest(@NotBlank @Size(max = 120) String plotName,
                               @NotNull @Positive Double areaAcres,
                               @NotBlank @Size(max = 100) String cropType,
                               @Size(max = 500) String notes) {}
    public record FieldResponse(Long id, String plotName, double areaAcres, String cropType, String notes) {}

    public record EquipmentRequest(@NotBlank @Size(max = 140) String name,
                                   @NotNull EquipmentType type,
                                   @NotNull @PositiveOrZero BigDecimal ratePerHour,
                                   @NotNull @PositiveOrZero BigDecimal ratePerAcre,
                                   @NotNull EquipmentStatus status,
                                   @PositiveOrZero double currentEngineHours,
                                   @Positive double serviceIntervalHours,
                                   @PositiveOrZero double lastServiceHours,
                                   LocalDate nextAvailableDate,
                                   @PositiveOrZero BigDecimal securityDeposit,
                                   boolean dieselBilledToFarmer) {}
    public record EquipmentResponse(Long id, String name, EquipmentType type, BigDecimal ratePerHour,
                                    BigDecimal ratePerAcre, EquipmentStatus status, double currentEngineHours,
                                    double serviceIntervalHours, double lastServiceHours,
                                    LocalDate nextAvailableDate, BigDecimal securityDeposit,
                                    boolean dieselBilledToFarmer) {}
    public record EquipmentStatusRequest(@NotNull EquipmentStatus status, LocalDate nextAvailableDate) {}

    public record BookingRequest(@NotNull Long fieldId, @NotNull Long equipmentId,
                                 @NotNull @FutureOrPresent LocalDate bookingDate,
                                 @NotBlank @Size(max = 50) String timeSlot,
                                 @NotNull @Positive Double declaredAcres,
                                 @Size(max = 500) String notes) {}
    public record BookingResponse(Long id, Long farmerId, String farmerName, Long fieldId, String fieldName,
                                  Long equipmentId, String equipmentName, Long operatorId, String operatorName,
                                  LocalDate bookingDate, String timeSlot, double declaredAcres,
                                  BookingStatus status, String notes, Instant createdAt) {}
    public record BookingCreatedResponse(BookingResponse booking, String confirmationMessage, String confirmationCode) {}
    public record AssignmentRequest(@NotNull Long equipmentId, @NotNull Long operatorId) {}
    public record RejectRequest(@Size(max = 300) String reason) {}
    public record WorkStartRequest(@NotNull @PositiveOrZero Double startEngineHour) {}
    public record WorkCompleteRequest(@NotNull @Positive Double endEngineHour,
                                      @NotNull @Positive Double actualAcres,
                                      @NotBlank @Size(min = 4, max = 16) String farmerConfirmationCode) {}
    public record WorkResponse(Long id, Long bookingId, double startEngineHour, double endEngineHour,
                               double hoursWorked, double actualAcres, boolean farmerConfirmed,
                               String photoPath, Instant submittedAt, boolean acreageVarianceWarning) {}

    public record BillResponse(Long id, Long bookingId, BigDecimal rentalAmount, BigDecimal dieselAmount,
                               BigDecimal totalAmount, BigDecimal amountPaid, BigDecimal amountDue,
                               BillStatus status, Instant createdAt, boolean farmerConfirmed) {}
    public record PayRequest(@NotNull @Positive BigDecimal amount, @NotNull PaymentMethod method) {}
    public record PaymentResponse(Long id, Long billId, BigDecimal amount, PaymentMethod method, Instant paidAt) {}

    public record OperatorRequest(@NotBlank @Size(max = 120) String name,
                                  @NotBlank @Pattern(regexp = "^(?:\\+?91[ -]?)?[6-9][0-9]{9}$") String phone,
                                  @Email String email, @NotBlank @Size(min = 8, max = 72) String password,
                                  Long assignedEquipmentId, @NotNull @PositiveOrZero BigDecimal hourlyRate,
                                  boolean available) {}
    public record OperatorResponse(Long id, Long userId, String name, String phone, String email,
                                   Long assignedEquipmentId, String assignedEquipmentName,
                                   BigDecimal hourlyRate, boolean available) {}
    public record ToolRentalRequest(@NotNull Long farmerId, @NotNull Long equipmentId,
                                    @NotNull @FutureOrPresent LocalDate dueDate) {}
    public record ToolReturnRequest(@NotNull @PositiveOrZero BigDecimal damageCharge) {}
    public record ToolRentalResponse(Long id, Long farmerId, String farmerName, Long equipmentId,
                                     String equipmentName, LocalDate rentedDate, LocalDate dueDate,
                                     LocalDate returnedDate, BigDecimal depositAmount, BigDecimal lateFee,
                                     BigDecimal damageCharge, BigDecimal refundAmount, RentalStatus status) {}
    public record MaintenanceRequest(@NotNull Long equipmentId, @NotNull MaintenanceType type,
                                     @NotBlank @Size(max = 1000) String description,
                                     @NotNull Urgency urgency,
                                     @NotNull @PositiveOrZero BigDecimal cost) {}
    public record MaintenanceStatusRequest(@NotNull MaintenanceStatus status) {}
    public record MaintenanceResponse(Long id, Long equipmentId, String equipmentName,
                                       MaintenanceType type, String description, Urgency urgency,
                                       MaintenanceStatus status, Instant reportedAt, Instant resolvedAt,
                                       BigDecimal cost) {}
    public record InventoryRequest(@NotBlank @Size(max = 140) String partName,
                                  @NotNull @PositiveOrZero Integer quantity,
                                  @NotNull @PositiveOrZero Integer minQuantity,
                                  @NotNull @PositiveOrZero BigDecimal unitPrice) {}
    public record InventoryResponse(Long id, String partName, int quantity, int minQuantity, BigDecimal unitPrice) {}
    public record DieselRequest(@NotNull Long equipmentId, Long bookingId,
                                @NotNull @Positive BigDecimal litres,
                                @NotNull @PositiveOrZero BigDecimal costPerLitre,
                                @NotNull LocalDate date, boolean billedToFarmer) {}
    public record DieselResponse(Long id, Long equipmentId, String equipmentName, Long bookingId,
                                 BigDecimal litres, BigDecimal costPerLitre, BigDecimal total,
                                 LocalDate date, boolean billedToFarmer) {}
    public record OperatorDieselRequest(@NotNull Long equipmentId, Long bookingId,
                                        @NotNull @Positive BigDecimal litres,
                                        @NotNull @PositiveOrZero BigDecimal costPerLitre,
                                        @NotNull LocalDate date) {}
    public record BreakdownRequest(@NotNull Long equipmentId, @NotBlank @Size(max = 100) String issueType,
                                   @NotBlank @Size(max = 1000) String description, @NotNull Urgency urgency) {}
    public record OperatorPaymentCalculateRequest(@NotNull Long operatorId, @NotNull LocalDate periodStart,
                                                  @NotNull LocalDate periodEnd) {}
    public record OperatorPaymentResponse(Long id, Long operatorId, String operatorName,
                                          LocalDate periodStart, LocalDate periodEnd, double totalHours,
                                          BigDecimal amount, OperatorPaymentStatus status) {}
    public record ScheduleResponse(Long id, Long bookingId, Long equipmentId, String equipmentName,
                                   Long operatorId, String operatorName, LocalDateTime startDateTime,
                                   LocalDateTime endDateTime, boolean conflict) {}
    public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {}
}
