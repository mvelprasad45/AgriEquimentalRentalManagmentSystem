package com.agrirent.util;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.*;

import java.math.BigDecimal;

public final class DtoMapper {
    private DtoMapper() {}

    public static UserResponse user(AppUser user) {
        return new UserResponse(user.getId(), user.getName(), user.getRole(), user.getPhone(), user.getEmail());
    }

    public static FieldResponse field(FarmField field) {
        return new FieldResponse(field.getId(), field.getPlotName(), field.getAreaAcres(), field.getCropType(), field.getNotes());
    }

    public static EquipmentResponse equipment(Equipment item) {
        return new EquipmentResponse(item.getId(), item.getName(), item.getType(), item.getRatePerHour(),
                item.getRatePerAcre(), item.getStatus(), item.getCurrentEngineHours(), item.getServiceIntervalHours(),
                item.getLastServiceHours(), item.getNextAvailableDate(), item.getSecurityDeposit(), item.isDieselBilledToFarmer());
    }

    public static BookingResponse booking(Booking booking) {
        return new BookingResponse(booking.getId(), booking.getFarmer().getId(), booking.getFarmer().getUser().getName(),
                booking.getField().getId(), booking.getField().getPlotName(), booking.getEquipment().getId(),
                booking.getEquipment().getName(), booking.getOperator() == null ? null : booking.getOperator().getId(),
                booking.getOperator() == null ? null : booking.getOperator().getUser().getName(),
                booking.getBookingDate(), booking.getTimeSlot(), booking.getDeclaredAcres(), booking.getStatus(),
                booking.getNotes(), booking.getCreatedAt());
    }

    public static WorkResponse work(WorkRecord work) {
        boolean variance = work.getBooking().getDeclaredAcres() == 0
                || Math.abs(work.getActualAcres() - work.getBooking().getDeclaredAcres())
                / work.getBooking().getDeclaredAcres() > 0.10;
        return new WorkResponse(work.getId(), work.getBooking().getId(), work.getStartEngineHour(),
                work.getEndEngineHour(), work.getHoursWorked(), work.getActualAcres(), work.isFarmerConfirmed(),
                work.getPhotoPath(), work.getSubmittedAt(), variance);
    }

    public static BillResponse bill(Bill bill, BigDecimal amountPaid) {
        BigDecimal due = bill.getTotalAmount().subtract(amountPaid).max(BigDecimal.ZERO);
        return new BillResponse(bill.getId(), bill.getBooking().getId(), bill.getRentalAmount(),
                bill.getDieselAmount(), bill.getTotalAmount(), amountPaid, due, bill.getStatus(),
                bill.getCreatedAt(), bill.getWorkRecord().isFarmerConfirmed());
    }

    public static PaymentResponse payment(Payment payment) {
        return new PaymentResponse(payment.getId(), payment.getBill().getId(), payment.getAmount(),
                payment.getMethod(), payment.getPaidAt());
    }

    public static OperatorResponse operator(Operator operator) {
        AppUser user = operator.getUser();
        return new OperatorResponse(operator.getId(), user.getId(), user.getName(), user.getPhone(), user.getEmail(),
                operator.getAssignedEquipment() == null ? null : operator.getAssignedEquipment().getId(),
                operator.getAssignedEquipment() == null ? null : operator.getAssignedEquipment().getName(),
                operator.getHourlyRate(), operator.isAvailable());
    }

    public static ToolRentalResponse rental(ToolRental rental) {
        return new ToolRentalResponse(rental.getId(), rental.getFarmer().getId(), rental.getFarmer().getUser().getName(),
                rental.getEquipment().getId(), rental.getEquipment().getName(), rental.getRentedDate(),
                rental.getDueDate(), rental.getReturnedDate(), rental.getDepositAmount(), rental.getLateFee(),
                rental.getDamageCharge(), rental.getRefundAmount(), rental.getStatus());
    }

    public static MaintenanceResponse maintenance(Maintenance maintenance) {
        return new MaintenanceResponse(maintenance.getId(), maintenance.getEquipment().getId(),
                maintenance.getEquipment().getName(), maintenance.getType(), maintenance.getDescription(),
                maintenance.getUrgency(), maintenance.getStatus(), maintenance.getReportedAt(),
                maintenance.getResolvedAt(), maintenance.getCost());
    }

    public static InventoryResponse inventory(InventoryItem item) {
        return new InventoryResponse(item.getId(), item.getPartName(), item.getQuantity(), item.getMinQuantity(), item.getUnitPrice());
    }

    public static DieselResponse diesel(DieselRecord record) {
        return new DieselResponse(record.getId(), record.getEquipment().getId(), record.getEquipment().getName(),
                record.getBooking() == null ? null : record.getBooking().getId(), record.getLitres(),
                record.getCostPerLitre(), record.getTotal(), record.getDate(), record.isBilledToFarmer());
    }

    public static OperatorPaymentResponse operatorPayment(OperatorPayment payment) {
        return new OperatorPaymentResponse(payment.getId(), payment.getOperator().getId(),
                payment.getOperator().getUser().getName(), payment.getPeriodStart(), payment.getPeriodEnd(),
                payment.getTotalHours(), payment.getAmount(), payment.getStatus());
    }
}
