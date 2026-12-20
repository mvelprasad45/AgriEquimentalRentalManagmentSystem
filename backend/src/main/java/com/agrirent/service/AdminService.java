package com.agrirent.service;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.*;
import com.agrirent.entity.DomainEnums.*;
import com.agrirent.exception.ApiException;
import com.agrirent.repository.*;
import com.agrirent.util.DtoMapper;
import com.agrirent.util.PageMapper;
import com.agrirent.util.TimeSlots;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AdminService {
    private static final List<BookingStatus> ACTIVE_BOOKINGS =
            List.of(BookingStatus.PENDING, BookingStatus.APPROVED, BookingStatus.ASSIGNED, BookingStatus.IN_PROGRESS);
    private static final List<BookingStatus> CLOSED_BOOKINGS = List.of(BookingStatus.CANCELLED, BookingStatus.REJECTED);
    private final BookingRepository bookings;
    private final BookingStatusHistoryRepository history;
    private final EquipmentRepository equipment;
    private final OperatorRepository operators;
    private final UserRepository users;
    private final FarmerRepository farmers;
    private final BillRepository bills;
    private final PaymentRepository payments;
    private final ToolRentalRepository rentals;
    private final ScheduleRepository schedules;
    private final MaintenanceRepository maintenance;
    private final InventoryRepository inventory;
    private final DieselRecordRepository diesel;
    private final OperatorPaymentRepository operatorPayments;
    private final WorkRecordRepository workRecords;
    private final PasswordEncoder passwordEncoder;
    private final BigDecimal lateFeePerDay;

    public AdminService(BookingRepository bookings, BookingStatusHistoryRepository history,
                        EquipmentRepository equipment, OperatorRepository operators, UserRepository users,
                        FarmerRepository farmers, BillRepository bills, PaymentRepository payments,
                        ToolRentalRepository rentals, ScheduleRepository schedules,
                        MaintenanceRepository maintenance, InventoryRepository inventory,
                        DieselRecordRepository diesel, OperatorPaymentRepository operatorPayments,
                        WorkRecordRepository workRecords, PasswordEncoder passwordEncoder,
                        @Value("${app.tool-rental.late-fee-per-day:150.00}") BigDecimal lateFeePerDay) {
        this.bookings = bookings;
        this.history = history;
        this.equipment = equipment;
        this.operators = operators;
        this.users = users;
        this.farmers = farmers;
        this.bills = bills;
        this.payments = payments;
        this.rentals = rentals;
        this.schedules = schedules;
        this.maintenance = maintenance;
        this.inventory = inventory;
        this.diesel = diesel;
        this.operatorPayments = operatorPayments;
        this.workRecords = workRecords;
        this.passwordEncoder = passwordEncoder;
        this.lateFeePerDay = lateFeePerDay;
    }

    public Map<String, Object> dashboard() {
        LocalDate today = LocalDate.now();
        List<Payment> allPayments = payments.findAll();
        BigDecimal todayRevenue = allPayments.stream()
                .filter(p -> p.getPaidAt().atZone(ZoneId.systemDefault()).toLocalDate().equals(today))
                .map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        List<BigDecimal> monthlyIncome = new ArrayList<>();
        YearMonth current = YearMonth.now();
        for (int i = 11; i >= 0; i--) {
            YearMonth month = current.minusMonths(i);
            BigDecimal income = allPayments.stream()
                    .filter(p -> YearMonth.from(p.getPaidAt().atZone(ZoneId.systemDefault())).equals(month))
                    .map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            monthlyIncome.add(income);
        }
        Map<Long, BigDecimal> paidByBill = allPayments.stream().collect(Collectors.groupingBy(
                payment -> payment.getBill().getId(),
                Collectors.mapping(Payment::getAmount, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));
        BigDecimal pending = bills.findByStatusNot(BillStatus.PAID).stream()
                .map(b -> b.getTotalAmount().subtract(paidByBill.getOrDefault(b.getId(), BigDecimal.ZERO)).max(BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, BigDecimal> paymentSplit = allPayments.stream().collect(Collectors.groupingBy(
                payment -> payment.getMethod().name(), Collectors.mapping(Payment::getAmount,
                        Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));
        return Map.of("todayRevenue", todayRevenue, "totalBookings", bookings.count(),
                "activeJobs", bookings.countByStatusIn(List.of(BookingStatus.ASSIGNED, BookingStatus.IN_PROGRESS)),
                "pendingPayments", pending, "monthlyIncome", monthlyIncome, "paymentSplit", paymentSplit);
    }

    public PageResponse<BookingResponse> bookings(BookingStatus status, int page, int size) {
        Page<Booking> result = status == null
                ? bookings.findAll(PageRequest.of(validPage(page), validSize(size)))
                : bookings.findByStatus(status, PageRequest.of(validPage(page), validSize(size)));
        return PageMapper.map(result, DtoMapper::booking);
    }

    @Transactional
    public BookingResponse approve(long id) {
        Booking booking = booking(id);
        requireStatus(booking, BookingStatus.PENDING);
        booking.setStatus(BookingStatus.APPROVED);
        addHistory(booking, "Approved by admin");
        return DtoMapper.booking(bookings.save(booking));
    }

    @Transactional
    public BookingResponse reject(long id, String reason) {
        Booking booking = booking(id);
        requireStatus(booking, BookingStatus.PENDING);
        booking.setStatus(BookingStatus.REJECTED);
        addHistory(booking, reason == null || reason.isBlank() ? "Rejected by admin" : reason);
        return DtoMapper.booking(bookings.save(booking));
    }

    @Transactional
    public BookingResponse assign(long id, AssignmentRequest request) {
        Booking booking = booking(id);
        if (booking.getStatus() != BookingStatus.APPROVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Approve the booking before assigning equipment and operator");
        }
        Equipment machine = equipment.findByIdForUpdate(request.equipmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Equipment not found"));
        Operator operator = operators.findByIdForUpdate(request.operatorId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Operator not found"));
        if (machine.getStatus() == EquipmentStatus.UNDER_MAINTENANCE) {
            throw new ApiException(HttpStatus.CONFLICT, "Equipment is under maintenance");
        }
        if (machine.getStatus() == EquipmentStatus.BOOKED
                && (machine.getNextAvailableDate() == null || booking.getBookingDate().isBefore(machine.getNextAvailableDate()))) {
            throw new ApiException(HttpStatus.CONFLICT, "Equipment is not available on the booking date");
        }
        if (hasAllocationConflict(booking, machine, operator)) {
            throw new ApiException(HttpStatus.CONFLICT, "Equipment or operator already has an overlapping booking");
        }

        booking.setEquipment(machine);
        booking.setOperator(operator);
        booking.setStatus(BookingStatus.ASSIGNED);
        booking = bookings.save(booking);

        Schedule schedule = schedules.findByBookingId(id).orElseGet(Schedule::new);
        schedule.setBooking(booking);
        schedule.setEquipment(machine);
        schedule.setOperator(operator);
        schedule.setStartDateTime(TimeSlots.start(booking.getBookingDate(), booking.getTimeSlot()));
        schedule.setEndDateTime(TimeSlots.end(booking.getBookingDate(), booking.getTimeSlot()));
        schedules.save(schedule);
        machine.setStatus(EquipmentStatus.BOOKED);
        machine.setNextAvailableDate(booking.getBookingDate().plusDays(1));
        equipment.save(machine);
        operator.setAvailable(false);
        operators.save(operator);
        addHistory(booking, "Assigned " + machine.getName() + " and " + operator.getUser().getName());
        return DtoMapper.booking(booking);
    }

    public PageResponse<EquipmentResponse> equipment(int page, int size) {
        return PageMapper.map(equipment.findAll(PageRequest.of(validPage(page), validSize(size))), DtoMapper::equipment);
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request) {
        Equipment item = new Equipment();
        applyEquipment(item, request);
        return DtoMapper.equipment(equipment.save(item));
    }

    @Transactional
    public EquipmentResponse updateEquipment(long id, EquipmentRequest request) {
        Equipment item = equipmentById(id);
        applyEquipment(item, request);
        return DtoMapper.equipment(equipment.save(item));
    }

    @Transactional
    public EquipmentResponse updateEquipmentStatus(long id, EquipmentStatusRequest request) {
        Equipment item = equipmentById(id);
        item.setStatus(request.status());
        item.setNextAvailableDate(request.nextAvailableDate());
        return DtoMapper.equipment(equipment.save(item));
    }

    @Transactional
    public void deleteEquipment(long id) {
        equipment.delete(equipmentById(id));
    }

    public PageResponse<EquipmentResponse> equipmentAvailability(LocalDate date, int page, int size) {
        LocalDate requestedDate = date == null ? LocalDate.now() : date;
        return slice(equipment.findAll().stream().filter(item -> equipmentAvailableOn(item, requestedDate))
                .map(DtoMapper::equipment).toList(), page, size);
    }

    public PageResponse<OperatorResponse> operators(int page, int size) {
        return PageMapper.map(operators.findAll(PageRequest.of(validPage(page), validSize(size))), DtoMapper::operator);
    }

    public PageResponse<OperatorResponse> availableOperators(LocalDate date, int page, int size) {
        LocalDate requestedDate = date == null ? LocalDate.now() : date;
        List<OperatorResponse> results = operators.findAll().stream().filter(Operator::isAvailable)
                .filter(operator -> bookings.findByBookingDate(requestedDate).stream().noneMatch(booking ->
                        booking.getOperator() != null && booking.getOperator().getId().equals(operator.getId())
                                && ACTIVE_BOOKINGS.contains(booking.getStatus())))
                .map(DtoMapper::operator).toList();
        return slice(results, page, size);
    }

    @Transactional
    public OperatorResponse createOperator(OperatorRequest request) {
        String phone = normalizePhone(request.phone());
        if (users.existsByPhone(phone) || (request.email() != null && users.existsByEmailIgnoreCase(request.email()))) {
            throw new ApiException(HttpStatus.CONFLICT, "Phone number or email is already registered");
        }
        AppUser user = new AppUser();
        user.setName(request.name().trim());
        user.setPhone(phone);
        user.setEmail(blankToNull(request.email()));
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.OPERATOR);
        user = users.save(user);
        Operator operator = new Operator();
        operator.setUser(user);
        operator.setHourlyRate(request.hourlyRate());
        operator.setAvailable(request.available());
        if (request.assignedEquipmentId() != null) {
            operator.setAssignedEquipment(equipmentById(request.assignedEquipmentId()));
        }
        return DtoMapper.operator(operators.save(operator));
    }

    @Transactional
    public OperatorResponse updateOperator(long id, OperatorRequest request) {
        Operator operator = operators.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Operator not found"));
        AppUser user = operator.getUser();
        String phone = normalizePhone(request.phone());
        users.findByPhone(phone).filter(existing -> !existing.getId().equals(user.getId()))
                .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "Phone number is already registered"); });
        if (request.email() != null && !request.email().isBlank()) {
            users.findByEmailIgnoreCase(request.email().trim()).filter(existing -> !existing.getId().equals(user.getId()))
                    .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "Email is already registered"); });
        }
        user.setName(request.name().trim());
        user.setPhone(phone);
        user.setEmail(blankToNull(request.email()));
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        users.save(user);
        operator.setHourlyRate(request.hourlyRate());
        operator.setAvailable(request.available());
        operator.setAssignedEquipment(request.assignedEquipmentId() == null ? null : equipmentById(request.assignedEquipmentId()));
        return DtoMapper.operator(operators.save(operator));
    }

    @Transactional
    public void deleteOperator(long id) {
        Operator operator = operators.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Operator not found"));
        if (bookings.findAll().stream().anyMatch(b -> b.getOperator() != null
                && b.getOperator().getId().equals(id) && ACTIVE_BOOKINGS.contains(b.getStatus()))) {
            throw new ApiException(HttpStatus.CONFLICT, "Operator has active bookings");
        }
        AppUser user = operator.getUser();
        operators.delete(operator);
        users.delete(user);
    }

    public PageResponse<FarmerAdminResponse> farmers(String search, int page, int size) {
        String term = search == null || search.isBlank() ? null : search.trim();
        Page<Farmer> result = farmers.search(term, PageRequest.of(validPage(page), validSize(size)));
        return PageMapper.map(result, farmer -> new FarmerAdminResponse(farmer.getId(), farmer.getUser().getId(),
                farmer.getUser().getName(), farmer.getUser().getPhone(), farmer.getUser().getEmail(),
                farmer.getVillage(), farmer.getPreferredLanguage()));
    }

    public Map<String, Object> farmerHistory(long id, int page, int size) {
        Farmer farmer = farmers.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer not found"));
        Page<Booking> farmerBookings = bookings.findByFarmerId(id, PageRequest.of(validPage(page), validSize(size)));
        Page<Bill> farmerBills = bills.findByBookingFarmerId(id, PageRequest.of(validPage(page), validSize(size)));
        return Map.of("farmer", farmer.getUser().getName(),
                "bookings", PageMapper.map(farmerBookings, DtoMapper::booking),
                "bills", PageMapper.map(farmerBills, bill -> DtoMapper.bill(bill, totalPaid(bill.getId()))));
    }

    public PageResponse<ScheduleResponse> schedule(LocalDate from, LocalDate to, int page, int size) {
        LocalDate start = from == null ? LocalDate.now().minusMonths(1) : from;
        LocalDate finish = to == null ? LocalDate.now().plusMonths(1) : to;
        if (finish.isBefore(start)) throw new ApiException(HttpStatus.BAD_REQUEST, "to must not be before from");
        List<Schedule> results = schedules.findByStartDateTimeBetween(start.atStartOfDay(), finish.plusDays(1).atStartOfDay());
        List<ScheduleResponse> mapped = results.stream().map(s -> new ScheduleResponse(s.getId(), s.getBooking().getId(),
                s.getEquipment().getId(), s.getEquipment().getName(), s.getOperator().getId(),
                s.getOperator().getUser().getName(), s.getStartDateTime(), s.getEndDateTime(),
                hasScheduleConflict(s, results))).toList();
        return slice(mapped, page, size);
    }

    public PageResponse<BillResponse> payments(BillStatus status, int page, int size) {
        Page<Bill> result = status == null
                ? bills.findAll(PageRequest.of(validPage(page), validSize(size)))
                : bills.findByStatus(status, PageRequest.of(validPage(page), validSize(size)));
        return PageMapper.map(result, bill -> DtoMapper.bill(bill, totalPaid(bill.getId())));
    }

    @Transactional
    public BillResponse markBillPaid(long id) {
        Bill bill = bills.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Bill not found"));
        BigDecimal due = bill.getTotalAmount().subtract(totalPaid(id)).max(BigDecimal.ZERO);
        if (due.signum() > 0) {
            Payment payment = new Payment();
            payment.setBill(bill);
            payment.setAmount(due);
            payment.setMethod(PaymentMethod.CASH);
            payments.save(payment);
        }
        bill.setStatus(BillStatus.PAID);
        return DtoMapper.bill(bills.save(bill), totalPaid(id));
    }

    public PageResponse<ToolRentalResponse> toolRentals(int page, int size) {
        return PageMapper.map(rentals.findAllByOrderByRentedDateDesc(PageRequest.of(validPage(page), validSize(size))), DtoMapper::rental);
    }

    @Transactional
    public ToolRentalResponse rentTool(ToolRentalRequest request) {
        Farmer farmer = farmers.findById(request.farmerId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer not found"));
        Equipment tool = equipmentById(request.equipmentId());
        if (tool.getType() != EquipmentType.SMALL_TOOL) throw new ApiException(HttpStatus.BAD_REQUEST, "Only small tools can be rented here");
        if (tool.getStatus() == EquipmentStatus.UNDER_MAINTENANCE
                || (tool.getStatus() == EquipmentStatus.BOOKED && tool.getNextAvailableDate() == null)
                || (tool.getNextAvailableDate() != null && tool.getNextAvailableDate().isAfter(LocalDate.now()))) {
            throw new ApiException(HttpStatus.CONFLICT, "Tool is not currently available");
        }
        ToolRental rental = new ToolRental();
        rental.setFarmer(farmer);
        rental.setEquipment(tool);
        rental.setRentedDate(LocalDate.now());
        rental.setDueDate(request.dueDate());
        rental.setDepositAmount(tool.getSecurityDeposit() == null ? BigDecimal.ZERO : tool.getSecurityDeposit());
        rental.setLateFee(BigDecimal.ZERO);
        rental.setDamageCharge(BigDecimal.ZERO);
        rental.setStatus(RentalStatus.RENTED);
        tool.setStatus(EquipmentStatus.BOOKED);
        tool.setNextAvailableDate(request.dueDate().plusDays(1));
        equipment.save(tool);
        return DtoMapper.rental(rentals.save(rental));
    }

    @Transactional
    public ToolRentalResponse returnTool(long id, ToolReturnRequest request) {
        ToolRental rental = rentals.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tool rental not found"));
        if (rental.getStatus() != RentalStatus.RENTED && rental.getStatus() != RentalStatus.OVERDUE) {
            throw new ApiException(HttpStatus.CONFLICT, "Tool rental has already been returned");
        }
        LocalDate returned = LocalDate.now();
        long daysLate = Math.max(0, Duration.between(rental.getDueDate().atStartOfDay(), returned.atStartOfDay()).toDays());
        BigDecimal fee = lateFeePerDay.multiply(BigDecimal.valueOf(daysLate));
        BigDecimal refund = rental.getDepositAmount().subtract(fee).subtract(request.damageCharge()).max(BigDecimal.ZERO);
        rental.setReturnedDate(returned);
        rental.setLateFee(fee);
        rental.setDamageCharge(request.damageCharge());
        rental.setRefundAmount(refund);
        rental.setStatus(RentalStatus.RETURNED);
        Equipment tool = rental.getEquipment();
        tool.setStatus(EquipmentStatus.AVAILABLE);
        tool.setNextAvailableDate(returned);
        equipment.save(tool);
        return DtoMapper.rental(rentals.save(rental));
    }

    public PageResponse<EquipmentResponse> maintenanceAlerts(int page, int size) {
        List<EquipmentResponse> alerts = equipment.findAll().stream().filter(item -> item.getServiceIntervalHours() > 0
                        && item.getCurrentEngineHours() - item.getLastServiceHours() >= item.getServiceIntervalHours() - 20)
                .map(DtoMapper::equipment).toList();
        return slice(alerts, page, size);
    }

    public PageResponse<MaintenanceResponse> breakdowns(int page, int size) {
        return PageMapper.map(maintenance.findByType(MaintenanceType.BREAKDOWN,
                PageRequest.of(validPage(page), validSize(size))), DtoMapper::maintenance);
    }

    public PageResponse<MaintenanceResponse> maintenance(int page, int size) {
        return PageMapper.map(maintenance.findAll(PageRequest.of(validPage(page), validSize(size))), DtoMapper::maintenance);
    }

    @Transactional
    public MaintenanceResponse updateMaintenance(long id, MaintenanceStatusRequest request) {
        Maintenance item = maintenance.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Maintenance record not found"));
        item.setStatus(request.status());
        if (request.status() == MaintenanceStatus.RESOLVED) {
            item.setResolvedAt(Instant.now());
            Equipment machine = item.getEquipment();
            if (item.getType() == MaintenanceType.SERVICE) machine.setLastServiceHours(machine.getCurrentEngineHours());
            boolean remainingIssue = maintenance.findAll().stream().anyMatch(other -> !other.getId().equals(item.getId())
                    && other.getEquipment().getId().equals(machine.getId())
                    && other.getStatus() != MaintenanceStatus.RESOLVED);
            if (!remainingIssue) machine.setStatus(EquipmentStatus.AVAILABLE);
            equipment.save(machine);
        } else if (item.getType() == MaintenanceType.BREAKDOWN) {
            item.getEquipment().setStatus(EquipmentStatus.UNDER_MAINTENANCE);
            equipment.save(item.getEquipment());
        }
        return DtoMapper.maintenance(maintenance.save(item));
    }

    @Transactional
    public MaintenanceResponse scheduleService(MaintenanceRequest request) {
        if (request.type() != MaintenanceType.SERVICE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This endpoint only schedules service maintenance");
        }
        Equipment machine = equipmentById(request.equipmentId());
        Maintenance item = new Maintenance();
        item.setEquipment(machine);
        item.setType(MaintenanceType.SERVICE);
        item.setDescription(request.description());
        item.setUrgency(request.urgency());
        item.setCost(request.cost());
        item.setStatus(MaintenanceStatus.REPORTED);
        machine.setStatus(EquipmentStatus.UNDER_MAINTENANCE);
        equipment.save(machine);
        return DtoMapper.maintenance(maintenance.save(item));
    }

    public PageResponse<InventoryResponse> inventory(int page, int size) {
        return PageMapper.map(inventory.findAllByOrderByPartNameAsc(PageRequest.of(validPage(page), validSize(size))), DtoMapper::inventory);
    }

    public PageResponse<InventoryResponse> lowStock(int page, int size) {
        return slice(inventory.findLowStock().stream().map(DtoMapper::inventory).toList(), page, size);
    }

    @Transactional
    public InventoryResponse createInventory(InventoryRequest request) {
        InventoryItem item = new InventoryItem();
        applyInventory(item, request);
        return DtoMapper.inventory(inventory.save(item));
    }

    @Transactional
    public InventoryResponse updateInventory(long id, InventoryRequest request) {
        InventoryItem item = inventory.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory item not found"));
        applyInventory(item, request);
        return DtoMapper.inventory(inventory.save(item));
    }

    @Transactional
    public void deleteInventory(long id) {
        InventoryItem item = inventory.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory item not found"));
        inventory.delete(item);
    }

    public PageResponse<DieselResponse> diesel(int page, int size) {
        return PageMapper.map(diesel.findAllByOrderByDateDesc(PageRequest.of(validPage(page), validSize(size))), DtoMapper::diesel);
    }

    @Transactional
    public DieselResponse createDiesel(DieselRequest request) {
        Equipment machine = equipmentById(request.equipmentId());
        Booking booking = request.bookingId() == null ? null : booking(request.bookingId());
        if (booking != null && !booking.getEquipment().getId().equals(machine.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Diesel equipment does not match the booking equipment");
        }
        DieselRecord record = new DieselRecord();
        record.setEquipment(machine);
        record.setBooking(booking);
        record.setLitres(request.litres());
        record.setCostPerLitre(request.costPerLitre());
        record.setTotal(request.litres().multiply(request.costPerLitre()));
        record.setDate(request.date());
        record.setBilledToFarmer(request.billedToFarmer());
        return DtoMapper.diesel(diesel.save(record));
    }

    @Transactional
    public DieselResponse updateDiesel(long id, DieselRequest request) {
        DieselRecord record = diesel.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Diesel record not found"));
        Equipment machine = equipmentById(request.equipmentId());
        record.setEquipment(machine);
        record.setBooking(request.bookingId() == null ? null : booking(request.bookingId()));
        record.setLitres(request.litres());
        record.setCostPerLitre(request.costPerLitre());
        record.setTotal(request.litres().multiply(request.costPerLitre()));
        record.setDate(request.date());
        record.setBilledToFarmer(request.billedToFarmer());
        return DtoMapper.diesel(diesel.save(record));
    }

    @Transactional
    public void deleteDiesel(long id) {
        DieselRecord record = diesel.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Diesel record not found"));
        diesel.delete(record);
    }

    public Map<String, Object> dieselSummary(Long equipmentId, YearMonth month) {
        List<DieselRecord> records = diesel.findAll().stream()
                .filter(record -> equipmentId == null || record.getEquipment().getId().equals(equipmentId))
                .filter(record -> month == null || YearMonth.from(record.getDate()).equals(month)).toList();
        BigDecimal totalCost = records.stream().map(DieselRecord::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal litres = records.stream().map(DieselRecord::getLitres).reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, BigDecimal> byMachine = records.stream().collect(Collectors.groupingBy(
                record -> record.getEquipment().getName(),
                Collectors.mapping(DieselRecord::getTotal, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));
        return Map.of("litres", litres, "totalCost", totalCost, "byMachine", byMachine, "records", records.stream().map(DtoMapper::diesel).toList());
    }

    public Map<String, Object> analytics() {
        List<Bill> allBills = bills.findAll();
        Map<Long, BigDecimal> revenueByMachine = new HashMap<>();
        for (Bill bill : allBills) {
            Long machineId = bill.getBooking().getEquipment().getId();
            revenueByMachine.merge(machineId, bill.getTotalAmount(), BigDecimal::add);
        }
        Map<Long, Double> hoursByMachine = workRecords.findAll().stream().collect(Collectors.groupingBy(
                w -> w.getBooking().getEquipment().getId(), Collectors.summingDouble(WorkRecord::getHoursWorked)));
        Equipment highestRevenue = equipment.findAll().stream()
                .max(Comparator.comparing(item -> revenueByMachine.getOrDefault(item.getId(), BigDecimal.ZERO))).orElse(null);
        List<String> unused = equipment.findAll().stream().filter(item -> hoursByMachine.getOrDefault(item.getId(), 0.0) == 0)
                .map(Equipment::getName).toList();
        List<Map<String, Object>> mostUsed = equipment.findAll().stream()
                .sorted(Comparator.comparingDouble((Equipment item) -> hoursByMachine.getOrDefault(item.getId(), 0.0)).reversed())
                .map(item -> Map.<String, Object>of("equipmentId", item.getId(), "name", item.getName(),
                        "hours", hoursByMachine.getOrDefault(item.getId(), 0.0))).toList();
        Map<Long, BigDecimal> dieselByMachine = diesel.findAll().stream().collect(Collectors.groupingBy(
                record -> record.getEquipment().getId(), Collectors.mapping(DieselRecord::getTotal,
                        Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));
        Map<Long, BigDecimal> maintenanceByMachine = maintenance.findAll().stream().collect(Collectors.groupingBy(
                record -> record.getEquipment().getId(), Collectors.mapping(Maintenance::getCost,
                        Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));
        BigDecimal income = allBills.stream().map(Bill::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal expenses = diesel.findAll().stream().map(DieselRecord::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add)
                .add(maintenance.findAll().stream().map(Maintenance::getCost).reduce(BigDecimal.ZERO, BigDecimal::add));
        List<Map<String, Object>> profitPerMachine = equipment.findAll().stream().map(item -> Map.<String, Object>of(
                "equipmentId", item.getId(), "name", item.getName(),
                "revenue", revenueByMachine.getOrDefault(item.getId(), BigDecimal.ZERO),
                "dieselCost", dieselByMachine.getOrDefault(item.getId(), BigDecimal.ZERO),
                "maintenanceCost", maintenanceByMachine.getOrDefault(item.getId(), BigDecimal.ZERO),
                "profit", revenueByMachine.getOrDefault(item.getId(), BigDecimal.ZERO)
                        .subtract(dieselByMachine.getOrDefault(item.getId(), BigDecimal.ZERO))
                        .subtract(maintenanceByMachine.getOrDefault(item.getId(), BigDecimal.ZERO)))).toList();
        return Map.of("highestRevenueMachine", highestRevenue == null ? "—" : highestRevenue.getName(),
                "unusedMachines", unused, "mostUsedMachines", mostUsed, "income", income,
                "expenses", expenses, "profit", income.subtract(expenses), "profitPerMachine", profitPerMachine);
    }

    public PageResponse<OperatorPaymentResponse> operatorPayments(int page, int size) {
        return PageMapper.map(operatorPayments.findAllByOrderByPeriodStartDesc(
                PageRequest.of(validPage(page), validSize(size))), DtoMapper::operatorPayment);
    }

    @Transactional
    public OperatorPaymentResponse calculateOperatorPayment(OperatorPaymentCalculateRequest request) {
        if (request.periodEnd().isBefore(request.periodStart())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "periodEnd must not be before periodStart");
        }
        Operator operator = operators.findById(request.operatorId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Operator not found"));
        double hours = workRecords.findByBookingOperatorIdAndBookingBookingDateBetween(operator.getId(),
                        request.periodStart(), request.periodEnd()).stream()
                .mapToDouble(WorkRecord::getHoursWorked).sum();
        OperatorPayment payment = new OperatorPayment();
        payment.setOperator(operator);
        payment.setPeriodStart(request.periodStart());
        payment.setPeriodEnd(request.periodEnd());
        payment.setTotalHours(hours);
        payment.setAmount(operator.getHourlyRate().multiply(BigDecimal.valueOf(hours)));
        payment.setStatus(OperatorPaymentStatus.PENDING);
        return DtoMapper.operatorPayment(operatorPayments.save(payment));
    }

    @Transactional
    public OperatorPaymentResponse markOperatorPaymentPaid(long id) {
        OperatorPayment payment = operatorPayments.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Operator payment not found"));
        payment.setStatus(OperatorPaymentStatus.PAID);
        return DtoMapper.operatorPayment(operatorPayments.save(payment));
    }

    private boolean hasAllocationConflict(Booking target, Equipment machine, Operator operator) {
        return bookings.findByBookingDate(target.getBookingDate()).stream().anyMatch(other -> {
            if (other.getId().equals(target.getId()) || !ACTIVE_BOOKINGS.contains(other.getStatus())) return false;
            boolean sameMachine = other.getEquipment().getId().equals(machine.getId());
            boolean sameOperator = other.getOperator() != null && other.getOperator().getId().equals(operator.getId());
            return (sameMachine || sameOperator)
                    && TimeSlots.overlaps(target.getBookingDate(), target.getTimeSlot(),
                    other.getBookingDate(), other.getTimeSlot());
        });
    }

    private boolean hasScheduleConflict(Schedule target, List<Schedule> all) {
        return all.stream().anyMatch(other -> !other.getId().equals(target.getId())
                && target.getStartDateTime().isBefore(other.getEndDateTime())
                && target.getEndDateTime().isAfter(other.getStartDateTime())
                && (target.getEquipment().getId().equals(other.getEquipment().getId())
                || target.getOperator().getId().equals(other.getOperator().getId())));
    }

    private void addHistory(Booking booking, String note) {
        BookingStatusHistory event = new BookingStatusHistory();
        event.setBooking(booking);
        event.setStatus(booking.getStatus());
        event.setNote(note);
        history.save(event);
    }

    private void requireStatus(Booking booking, BookingStatus expected) {
        if (booking.getStatus() != expected) throw new ApiException(HttpStatus.CONFLICT, "Booking must be " + expected);
    }

    private Booking booking(long id) {
        return bookings.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    private Equipment equipmentById(long id) {
        return equipment.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Equipment not found"));
    }

    private boolean equipmentAvailableOn(Equipment item, LocalDate date) {
        if (item.getStatus() == EquipmentStatus.UNDER_MAINTENANCE) return false;
        if (item.getStatus() == EquipmentStatus.BOOKED && item.getNextAvailableDate() == null) return false;
        return item.getNextAvailableDate() == null || !item.getNextAvailableDate().isAfter(date);
    }

    private void applyEquipment(Equipment item, EquipmentRequest request) {
        item.setName(request.name().trim());
        item.setType(request.type());
        item.setRatePerHour(request.ratePerHour());
        item.setRatePerAcre(request.ratePerAcre());
        item.setStatus(request.status());
        item.setCurrentEngineHours(request.currentEngineHours());
        item.setServiceIntervalHours(request.serviceIntervalHours());
        item.setLastServiceHours(request.lastServiceHours());
        item.setNextAvailableDate(request.nextAvailableDate());
        item.setSecurityDeposit(request.securityDeposit());
        item.setDieselBilledToFarmer(request.dieselBilledToFarmer());
    }

    private void applyInventory(InventoryItem item, InventoryRequest request) {
        item.setPartName(request.partName().trim());
        item.setQuantity(request.quantity());
        item.setMinQuantity(request.minQuantity());
        item.setUnitPrice(request.unitPrice());
    }

    private BigDecimal totalPaid(long billId) {
        return payments.findByBillId(billId).stream().map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private String normalizePhone(String phone) {
        String digits = phone.replaceAll("\\D", "");
        return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim().toLowerCase(Locale.ROOT);
    }

    private int validPage(int page) {
        if (page < 0) throw new ApiException(HttpStatus.BAD_REQUEST, "page must be zero or greater");
        return page;
    }

    private int validSize(int size) {
        if (size < 1 || size > 100) throw new ApiException(HttpStatus.BAD_REQUEST, "size must be between 1 and 100");
        return size;
    }

    private <T> PageResponse<T> slice(List<T> items, int page, int size) {
        validPage(page);
        validSize(size);
        int start = Math.min(page * size, items.size());
        int end = Math.min(start + size, items.size());
        return new PageResponse<>(items.subList(start, end), page, size, items.size(),
                items.isEmpty() ? 0 : (int) Math.ceil((double) items.size() / size));
    }
}
