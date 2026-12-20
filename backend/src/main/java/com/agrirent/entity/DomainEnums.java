package com.agrirent.entity;

public final class DomainEnums {
    private DomainEnums() {}

    public enum Role { FARMER, ADMIN, OPERATOR }
    public enum Language { EN, HI, MR }
    public enum EquipmentType { TRACTOR, SEED_DRILL, HARVESTER, SMALL_TOOL }
    public enum EquipmentStatus { AVAILABLE, BOOKED, UNDER_MAINTENANCE }
    public enum BookingStatus { PENDING, APPROVED, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED, REJECTED }
    public enum BillStatus { UNPAID, PARTIAL, PAID }
    public enum PaymentMethod { UPI, CASH, CARD }
    public enum RentalStatus { RENTED, RETURNED, OVERDUE }
    public enum MaintenanceType { SERVICE, BREAKDOWN }
    public enum Urgency { LOW, MEDIUM, HIGH, CRITICAL }
    public enum MaintenanceStatus { REPORTED, UNDER_REPAIR, RESOLVED }
    public enum OperatorPaymentStatus { PENDING, PAID }
}
