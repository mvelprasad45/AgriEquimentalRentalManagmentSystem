package com.agrirent.service;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.*;
import com.agrirent.entity.DomainEnums.*;
import com.agrirent.exception.ApiException;
import com.agrirent.repository.*;
import com.agrirent.util.DtoMapper;
import com.agrirent.util.NotificationService;
import com.agrirent.util.PageMapper;
import com.agrirent.util.TimeSlots;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
@Transactional(readOnly = true)
public class FarmerService {
    private static final List<BookingStatus> ACTIVE_BOOKING_STATUSES =
            List.of(BookingStatus.PENDING, BookingStatus.APPROVED, BookingStatus.ASSIGNED, BookingStatus.IN_PROGRESS);
    private final CurrentUserService currentUser;
    private final FarmerRepository farmers;
    private final FarmFieldRepository fields;
    private final EquipmentRepository equipment;
    private final BookingRepository bookings;
    private final BookingStatusHistoryRepository history;
    private final BillRepository bills;
    private final PaymentRepository payments;
    private final ToolRentalRepository rentals;
    private final NotificationService notifications;

    public FarmerService(CurrentUserService currentUser, FarmerRepository farmers, FarmFieldRepository fields,
                         EquipmentRepository equipment, BookingRepository bookings,
                         BookingStatusHistoryRepository history, BillRepository bills, PaymentRepository payments,
                         ToolRentalRepository rentals, NotificationService notifications) {
        this.currentUser = currentUser;
        this.farmers = farmers;
        this.fields = fields;
        this.equipment = equipment;
        this.bookings = bookings;
        this.history = history;
        this.bills = bills;
        this.payments = payments;
        this.rentals = rentals;
        this.notifications = notifications;
    }

    public ProfileResponse profile() {
        Farmer farmer = currentFarmer();
        AppUser user = farmer.getUser();
        return new ProfileResponse(farmer.getId(), user.getId(), user.getName(), user.getPhone(),
                user.getEmail(), farmer.getVillage(), farmer.getPreferredLanguage());
    }

    @Transactional
    public ProfileResponse updateProfile(ProfileUpdateRequest request) {
        Farmer farmer = currentFarmer();
        farmer.getUser().setName(request.name().trim());
        farmer.setVillage(request.village().trim());
        farmer.setPreferredLanguage(request.preferredLanguage());
        farmers.save(farmer);
        return profile();
    }

    public PageResponse<FieldResponse> fields(int page, int size) {
        Page<FarmField> result = fields.findByFarmerId(currentFarmer().getId(),
                PageRequest.of(validPage(page), validSize(size)));
        return PageMapper.map(result, DtoMapper::field);
    }

    @Transactional
    public FieldResponse createField(FieldRequest request) {
        FarmField field = new FarmField();
        field.setFarmer(currentFarmer());
        applyField(field, request);
        return DtoMapper.field(fields.save(field));
    }

    @Transactional
    public FieldResponse updateField(long id, FieldRequest request) {
        FarmField field = ownedField(id);
        applyField(field, request);
        return DtoMapper.field(fields.save(field));
    }

    @Transactional
    public void deleteField(long id) {
        fields.delete(ownedField(id));
    }

    public PageResponse<EquipmentResponse> equipment(EquipmentType type, Boolean available, LocalDate date, int page, int size) {
        List<Equipment> matching = equipment.findAll().stream()
                .filter(item -> type == null || item.getType() == type)
                .filter(item -> available == null || available == isAvailableOn(item, date == null ? LocalDate.now() : date))
                .toList();
        int from = Math.min(validPage(page) * validSize(size), matching.size());
        int to = Math.min(from + validSize(size), matching.size());
        List<EquipmentResponse> content = matching.subList(from, to).stream().map(DtoMapper::equipment).toList();
        int totalPages = (int) Math.ceil((double) matching.size() / validSize(size));
        return new PageResponse<>(content, page, size, matching.size(), totalPages);
    }

    public PageResponse<BookingResponse> bookings(BookingStatus status, int page, int size) {
        PageRequest pageable = PageRequest.of(validPage(page), validSize(size));
        Page<Booking> result = status == null
                ? bookings.findByFarmerId(currentFarmer().getId(), pageable)
                : bookings.findByFarmerIdAndStatus(currentFarmer().getId(), status, pageable);
        return PageMapper.map(result, DtoMapper::booking);
    }

    public Map<String, Object> booking(long id) {
        Booking booking = ownedBooking(id);
        List<Map<String, Object>> timeline = history.findByBookingIdOrderByChangedAtAsc(id).stream()
                .map(item -> Map.<String, Object>of("status", item.getStatus(), "note", Objects.toString(item.getNote(), ""),
                        "changedAt", item.getChangedAt())).toList();
        return Map.of("booking", DtoMapper.booking(booking), "timeline", timeline);
    }

    @Transactional
    public BookingCreatedResponse createBooking(BookingRequest request) {
        Farmer farmer = currentFarmer();
        FarmField field = ownedField(request.fieldId());
        Equipment machine = equipment.findByIdForUpdate(request.equipmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Equipment not found"));
        LocalDate date = request.bookingDate();
        if (date.isBefore(LocalDate.now())) throw new ApiException(HttpStatus.BAD_REQUEST, "Booking date cannot be in the past");
        if (request.declaredAcres() > field.getAreaAcres()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Declared acres cannot exceed the selected field area");
        }
        if (!isAvailableOn(machine, date)) {
            throw new ApiException(HttpStatus.CONFLICT, "Equipment is not available on the requested date");
        }
        for (Booking existing : bookings.findByBookingDate(date)) {
            if (ACTIVE_BOOKING_STATUSES.contains(existing.getStatus())
                    && existing.getEquipment().getId().equals(machine.getId())
                    && TimeSlots.overlaps(date, request.timeSlot(), existing.getBookingDate(), existing.getTimeSlot())) {
                throw new ApiException(HttpStatus.CONFLICT, "Equipment already has a booking in this time slot");
            }
        }

        Booking booking = new Booking();
        booking.setFarmer(farmer);
        booking.setField(field);
        booking.setEquipment(machine);
        booking.setBookingDate(date);
        booking.setTimeSlot(request.timeSlot().trim());
        booking.setDeclaredAcres(request.declaredAcres());
        booking.setNotes(request.notes());
        booking.setStatus(BookingStatus.PENDING);
        booking.setConfirmationCode(String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000)));
        booking = bookings.save(booking);
        addHistory(booking, "Booking request submitted");
        String message = notifications.bookingConfirmation(farmer.getUser().getName(), booking.getId(),
                farmer.getPreferredLanguage(), booking.getConfirmationCode());
        return new BookingCreatedResponse(DtoMapper.booking(booking), message, booking.getConfirmationCode());
    }

    @Transactional
    public BookingResponse cancelBooking(long id) {
        Booking booking = ownedBooking(id);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ApiException(HttpStatus.CONFLICT, "Only pending bookings can be cancelled");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        addHistory(booking, "Cancelled by farmer");
        return DtoMapper.booking(bookings.save(booking));
    }

    public PageResponse<BillResponse> bills(int page, int size) {
        Page<Bill> result = bills.findByBookingFarmerId(currentFarmer().getId(),
                PageRequest.of(validPage(page), validSize(size)));
        return PageMapper.map(result, this::billResponse);
    }

    public BillResponse bill(long id) {
        return billResponse(ownedBill(id));
    }

    @Transactional
    public BillResponse confirmWork(long id) {
        Bill bill = ownedBill(id);
        bill.getWorkRecord().setFarmerConfirmed(true);
        return billResponse(bills.save(bill));
    }

    @Transactional
    public BillResponse payBill(long id, PayRequest request) {
        Bill bill = ownedBill(id);
        BigDecimal paid = amountPaid(bill);
        BigDecimal due = bill.getTotalAmount().subtract(paid);
        if (request.amount().compareTo(due) > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment exceeds the outstanding bill balance");
        }
        Payment payment = new Payment();
        payment.setBill(bill);
        payment.setAmount(request.amount());
        payment.setMethod(request.method());
        payments.save(payment);
        BigDecimal updatedPaid = paid.add(request.amount());
        bill.setStatus(updatedPaid.compareTo(bill.getTotalAmount()) >= 0 ? BillStatus.PAID : BillStatus.PARTIAL);
        bills.save(bill);
        return billResponse(bill);
    }

    public Map<String, Object> paymentHistory(int page, int size) {
        List<PaymentResponse> paymentList = payments.findByBillBookingFarmerId(currentFarmer().getId()).stream()
                .sorted(Comparator.comparing(Payment::getPaidAt).reversed()).map(DtoMapper::payment).toList();
        BigDecimal totalPaid = paymentList.stream().map(PaymentResponse::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalPending = bills.findByBookingFarmerId(currentFarmer().getId()).stream()
                .map(bill -> bill.getTotalAmount().subtract(amountPaid(bill)).max(BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int start = Math.min(validPage(page) * validSize(size), paymentList.size());
        int end = Math.min(start + validSize(size), paymentList.size());
        return Map.of("payments", paymentList.subList(start, end), "totalPaid", totalPaid,
                "totalPending", totalPending, "page", page, "size", size, "totalElements", paymentList.size());
    }

    public PageResponse<ToolRentalResponse> toolRentals(int page, int size) {
        return PageMapper.map(rentals.findByFarmerId(currentFarmer().getId(),
                PageRequest.of(validPage(page), validSize(size))), DtoMapper::rental);
    }

    private BillResponse billResponse(Bill bill) {
        return DtoMapper.bill(bill, amountPaid(bill));
    }

    private BigDecimal amountPaid(Bill bill) {
        return payments.findByBillId(bill.getId()).stream().map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private boolean isAvailableOn(Equipment item, LocalDate date) {
        if (item.getStatus() == EquipmentStatus.UNDER_MAINTENANCE) return false;
        if (item.getStatus() == EquipmentStatus.BOOKED && item.getNextAvailableDate() == null) return false;
        return item.getNextAvailableDate() == null || !item.getNextAvailableDate().isAfter(date);
    }

    private void applyField(FarmField field, FieldRequest request) {
        field.setPlotName(request.plotName().trim());
        field.setAreaAcres(request.areaAcres());
        field.setCropType(request.cropType().trim());
        field.setNotes(request.notes());
    }

    private void addHistory(Booking booking, String note) {
        BookingStatusHistory item = new BookingStatusHistory();
        item.setBooking(booking);
        item.setStatus(booking.getStatus());
        item.setNote(note);
        history.save(item);
    }

    private Farmer currentFarmer() {
        return farmers.findByUserId(currentUser.user().getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer profile not found"));
    }

    private FarmField ownedField(long id) {
        return fields.findByIdAndFarmerId(id, currentFarmer().getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Field not found"));
    }

    private Booking ownedBooking(long id) {
        Booking booking = bookings.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!booking.getFarmer().getId().equals(currentFarmer().getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Booking not found");
        }
        return booking;
    }

    private Bill ownedBill(long id) {
        return bills.findByIdAndBookingFarmerId(id, currentFarmer().getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Bill not found"));
    }

    private int validPage(int page) {
        if (page < 0) throw new ApiException(HttpStatus.BAD_REQUEST, "page must be zero or greater");
        return page;
    }

    private int validSize(int size) {
        if (size < 1 || size > 100) throw new ApiException(HttpStatus.BAD_REQUEST, "size must be between 1 and 100");
        return size;
    }
}
