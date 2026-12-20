package com.agrirent.service;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.*;
import com.agrirent.entity.DomainEnums.*;
import com.agrirent.exception.ApiException;
import com.agrirent.repository.*;
import com.agrirent.util.DtoMapper;
import com.agrirent.util.PageMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.*;
import java.time.temporal.WeekFields;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class OperatorService {
    private static final List<BookingStatus> OPERATOR_JOB_STATUSES =
            List.of(BookingStatus.ASSIGNED, BookingStatus.IN_PROGRESS, BookingStatus.COMPLETED);
    private final CurrentUserService currentUser;
    private final OperatorRepository operators;
    private final BookingRepository bookings;
    private final BookingStatusHistoryRepository history;
    private final EquipmentRepository equipment;
    private final WorkRecordRepository workRecords;
    private final BillRepository bills;
    private final DieselRecordRepository diesel;
    private final MaintenanceRepository maintenance;
    private final ScheduleRepository schedules;
    private final OperatorPaymentRepository operatorPayments;
    private final Path uploadPath;

    public OperatorService(CurrentUserService currentUser, OperatorRepository operators, BookingRepository bookings,
                           BookingStatusHistoryRepository history, EquipmentRepository equipment,
                           WorkRecordRepository workRecords, BillRepository bills, DieselRecordRepository diesel,
                           MaintenanceRepository maintenance, ScheduleRepository schedules,
                           OperatorPaymentRepository operatorPayments,
                           com.agrirent.config.FileStorageConfig storage) {
        this.currentUser = currentUser;
        this.operators = operators;
        this.bookings = bookings;
        this.history = history;
        this.equipment = equipment;
        this.workRecords = workRecords;
        this.bills = bills;
        this.diesel = diesel;
        this.maintenance = maintenance;
        this.schedules = schedules;
        this.operatorPayments = operatorPayments;
        this.uploadPath = storage.getUploadPath();
    }

    public PageResponse<BookingResponse> jobs(String filter, int page, int size) {
        LocalDate today = LocalDate.now();
        List<Booking> all = bookings.findByOperatorIdAndStatusIn(currentOperator().getId(), OPERATOR_JOB_STATUSES);
        List<Booking> matching = all.stream().filter(booking -> switch (filter == null ? "" : filter.toLowerCase(Locale.ROOT)) {
            case "today" -> booking.getBookingDate().equals(today);
            case "upcoming" -> booking.getBookingDate().isAfter(today)
                    && booking.getStatus() != BookingStatus.COMPLETED;
            case "completed" -> booking.getStatus() == BookingStatus.COMPLETED;
            default -> true;
        }).sorted(Comparator.comparing(Booking::getBookingDate).thenComparing(Booking::getTimeSlot)).toList();
        return slice(matching.stream().map(DtoMapper::booking).toList(), page, size);
    }

    public Map<String, Object> job(long id) {
        Booking booking = assignedBooking(id);
        Optional<WorkRecord> record = workRecords.findByBookingId(id);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("booking", DtoMapper.booking(booking));
        result.put("workRecord", record.map(DtoMapper::work).orElse(null));
        result.put("confirmationCode", booking.getConfirmationCode());
        return result;
    }

    @Transactional
    public Map<String, Object> startJob(long id, WorkStartRequest request) {
        Booking booking = assignedBooking(id);
        if (booking.getStatus() != BookingStatus.ASSIGNED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only assigned jobs can be started");
        }
        Equipment machine = booking.getEquipment();
        if (request.startEngineHour() < machine.getCurrentEngineHours()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Start engine hours cannot be below the machine's current reading");
        }
        WorkRecord work = new WorkRecord();
        work.setBooking(booking);
        work.setStartEngineHour(request.startEngineHour());
        work.setEndEngineHour(request.startEngineHour());
        work.setHoursWorked(0);
        work.setActualAcres(booking.getDeclaredAcres());
        work.setFarmerConfirmed(false);
        work.setConfirmationCode(booking.getConfirmationCode());
        workRecords.save(work);
        booking.setStatus(BookingStatus.IN_PROGRESS);
        bookings.save(booking);
        addHistory(booking, "Operator started the job");
        return Map.of("booking", DtoMapper.booking(booking), "workRecord", DtoMapper.work(work));
    }

    @Transactional
    public Map<String, Object> completeJob(long id, WorkCompleteRequest request) {
        Booking booking = assignedBooking(id);
        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new ApiException(HttpStatus.CONFLICT, "Job must be in progress before it can be completed");
        }
        WorkRecord work = workRecords.findByBookingId(id)
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "Start the job before submitting a work record"));
        if (request.endEngineHour() <= work.getStartEngineHour()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End engine hours must be greater than start engine hours");
        }
        if (!booking.getConfirmationCode().equals(request.farmerConfirmationCode())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Farmer confirmation code is invalid");
        }

        work.setEndEngineHour(request.endEngineHour());
        work.setHoursWorked(request.endEngineHour() - work.getStartEngineHour());
        work.setActualAcres(request.actualAcres());
        work.setSubmittedAt(Instant.now());
        workRecords.save(work);

        Equipment machine = booking.getEquipment();
        machine.setCurrentEngineHours(Math.max(machine.getCurrentEngineHours(), request.endEngineHour()));
        boolean futureMachineBooking = bookings.findAll().stream().anyMatch(other ->
                !other.getId().equals(booking.getId()) && other.getEquipment().getId().equals(machine.getId())
                        && other.getBookingDate().isAfter(LocalDate.now())
                        && List.of(BookingStatus.ASSIGNED, BookingStatus.APPROVED).contains(other.getStatus()));
        machine.setStatus(futureMachineBooking ? EquipmentStatus.BOOKED : EquipmentStatus.AVAILABLE);
        if (!futureMachineBooking) machine.setNextAvailableDate(LocalDate.now());
        equipment.save(machine);

        booking.setStatus(BookingStatus.COMPLETED);
        bookings.save(booking);
        addHistory(booking, "Operator completed the job");
        Operator operator = currentOperator();
        operator.setAvailable(true);
        operators.save(operator);

        BigDecimal rental = machine.getRatePerHour().signum() > 0
                ? machine.getRatePerHour().multiply(BigDecimal.valueOf(work.getHoursWorked()))
                : machine.getRatePerAcre().multiply(BigDecimal.valueOf(work.getActualAcres()));
        BigDecimal dieselAmount = diesel.findByBookingId(id).stream()
                .filter(DieselRecord::isBilledToFarmer).map(DieselRecord::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Bill bill = bills.findByBookingId(id).orElseGet(Bill::new);
        bill.setBooking(booking);
        bill.setWorkRecord(work);
        bill.setRentalAmount(rental);
        bill.setDieselAmount(dieselAmount);
        bill.setTotalAmount(rental.add(dieselAmount));
        bill.setStatus(BillStatus.UNPAID);
        bill = bills.save(bill);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("workRecord", DtoMapper.work(work));
        response.put("bill", DtoMapper.bill(bill, BigDecimal.ZERO));
        response.put("acreageVarianceWarning", DtoMapper.work(work).acreageVarianceWarning());
        return response;
    }

    @Transactional
    public Map<String, Object> uploadPhoto(long id, MultipartFile file) throws IOException {
        Booking booking = assignedBooking(id);
        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new ApiException(HttpStatus.CONFLICT, "Photos can only be uploaded while a job is in progress");
        }
        if (file == null || file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a non-empty image no larger than 5 MB");
        }
        if (file.getContentType() == null || !file.getContentType().toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only image uploads are allowed");
        }
        try (InputStream input = file.getInputStream()) {
            if (ImageIO.read(input) == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "The uploaded file is not a supported image");
            }
        }
        WorkRecord work = workRecords.findByBookingId(id)
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "Start the job before uploading its photo"));
        String extension = safeImageExtension(file.getOriginalFilename(), file.getContentType());
        String filename = UUID.randomUUID() + extension;
        Path destination = uploadPath.resolve(filename).normalize();
        if (!destination.getParent().equals(uploadPath)) throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file name");
        file.transferTo(destination);
        work.setPhotoPath("/uploads/" + filename);
        workRecords.save(work);
        return Map.of("bookingId", id, "photoPath", work.getPhotoPath());
    }

    public PageResponse<DieselResponse> diesel(int page, int size) {
        Operator operator = currentOperator();
        Set<Long> allowedBookingIds = bookings.findByOperatorIdAndStatusIn(operator.getId(), OPERATOR_JOB_STATUSES)
                .stream().map(Booking::getId).collect(Collectors.toSet());
        List<DieselResponse> records = diesel.findAll().stream()
                .filter(record -> record.getBooking() != null && allowedBookingIds.contains(record.getBooking().getId()))
                .sorted(Comparator.comparing(DieselRecord::getDate).reversed()).map(DtoMapper::diesel).toList();
        return slice(records, page, size);
    }

    @Transactional
    public DieselResponse addDiesel(OperatorDieselRequest request) {
        Equipment machine = equipment.findById(request.equipmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Equipment not found"));
        Booking booking = request.bookingId() == null ? null : assignedBooking(request.bookingId());
        if (booking != null && !booking.getEquipment().getId().equals(machine.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Equipment does not match the operator's job");
        }
        DieselRecord record = new DieselRecord();
        record.setEquipment(machine);
        record.setBooking(booking);
        record.setLitres(request.litres());
        record.setCostPerLitre(request.costPerLitre());
        record.setTotal(request.litres().multiply(request.costPerLitre()));
        record.setDate(request.date());
        record.setBilledToFarmer(machine.isDieselBilledToFarmer());
        return DtoMapper.diesel(diesel.save(record));
    }

    public PageResponse<MaintenanceResponse> breakdowns(int page, int size) {
        List<MaintenanceResponse> reports = maintenance.findAll().stream()
                .filter(record -> record.getType() == MaintenanceType.BREAKDOWN)
                .filter(record -> record.getReportedBy() != null
                        && record.getReportedBy().getId().equals(currentUser.user().getId()))
                .sorted(Comparator.comparing(Maintenance::getReportedAt).reversed())
                .map(DtoMapper::maintenance).toList();
        return slice(reports, page, size);
    }

    @Transactional
    public MaintenanceResponse reportBreakdown(BreakdownRequest request) {
        Equipment machine = equipment.findById(request.equipmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Equipment not found"));
        boolean canReport = Objects.equals(currentOperator().getAssignedEquipment() == null ? null
                        : currentOperator().getAssignedEquipment().getId(), machine.getId())
                || bookings.findByOperatorIdAndStatusIn(currentOperator().getId(), OPERATOR_JOB_STATUSES)
                .stream().anyMatch(job -> job.getEquipment().getId().equals(machine.getId()));
        if (!canReport) throw new ApiException(HttpStatus.FORBIDDEN, "You are not assigned to this equipment");

        Maintenance item = new Maintenance();
        item.setEquipment(machine);
        item.setType(MaintenanceType.BREAKDOWN);
        item.setDescription(request.issueType() + ": " + request.description());
        item.setUrgency(request.urgency());
        item.setStatus(MaintenanceStatus.REPORTED);
        item.setReportedBy(currentUser.user());
        machine.setStatus(EquipmentStatus.UNDER_MAINTENANCE);
        equipment.save(machine);

        // Release future allocations so the manager can schedule replacement equipment.
        for (Booking booking : bookings.findAll()) {
            if (booking.getEquipment().getId().equals(machine.getId())
                    && booking.getBookingDate().isAfter(LocalDate.now())
                    && List.of(BookingStatus.APPROVED, BookingStatus.ASSIGNED).contains(booking.getStatus())) {
                booking.setStatus(BookingStatus.PENDING);
                booking.setOperator(null);
                bookings.save(booking);
                schedules.deleteByBookingId(booking.getId());
                addHistory(booking, "Returned to pending for rescheduling after breakdown");
            }
        }
        currentOperator().setAvailable(true);
        operators.save(currentOperator());
        return DtoMapper.maintenance(maintenance.save(item));
    }

    public Map<String, Object> workingHours(LocalDate from, LocalDate to) {
        LocalDate start = from == null ? LocalDate.now().with(DayOfWeek.MONDAY) : from;
        LocalDate end = to == null ? LocalDate.now() : to;
        if (end.isBefore(start)) throw new ApiException(HttpStatus.BAD_REQUEST, "to must not be before from");
        List<WorkRecord> records = workRecords.findByBookingOperatorIdAndBookingBookingDateBetween(currentOperator().getId(), start, end);
        Map<LocalDate, Double> daily = records.stream().collect(Collectors.groupingBy(
                item -> item.getBooking().getBookingDate(), TreeMap::new,
                Collectors.summingDouble(WorkRecord::getHoursWorked)));
        WeekFields weekFields = WeekFields.ISO;
        Map<String, Double> weekly = records.stream().collect(Collectors.groupingBy(
                item -> item.getBooking().getBookingDate().get(weekFields.weekBasedYear()) + "-W"
                        + item.getBooking().getBookingDate().get(weekFields.weekOfWeekBasedYear()),
                TreeMap::new, Collectors.summingDouble(WorkRecord::getHoursWorked)));
        return Map.of("daily", daily, "weekly", weekly,
                "totalHours", records.stream().mapToDouble(WorkRecord::getHoursWorked).sum());
    }

    public Map<String, Object> earnings() {
        Operator operator = currentOperator();
        LocalDate monthStart = LocalDate.now().withDayOfMonth(1);
        List<WorkRecord> completed = workRecords.findByBookingOperatorIdAndBookingBookingDateBetween(operator.getId(),
                monthStart, LocalDate.now());
        BigDecimal earned = BigDecimal.valueOf(completed.stream().mapToDouble(WorkRecord::getHoursWorked).sum())
                .multiply(operator.getHourlyRate());
        BigDecimal paid = operatorPayments.findByOperatorId(operator.getId()).stream()
                .filter(item -> !item.getPeriodEnd().isBefore(monthStart) && !item.getPeriodStart().isAfter(LocalDate.now()))
                .filter(item -> item.getStatus() == OperatorPaymentStatus.PAID)
                .map(OperatorPayment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of("monthHours", completed.stream().mapToDouble(WorkRecord::getHoursWorked).sum(),
                "earnedThisMonth", earned, "paid", paid, "pending", earned.subtract(paid).max(BigDecimal.ZERO));
    }

    public Map<String, Object> dashboard() {
        Operator operator = currentOperator();
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(DayOfWeek.MONDAY);
        LocalDate monthStart = today.withDayOfMonth(1);
        List<Booking> assigned = bookings.findByOperatorIdAndStatusIn(operator.getId(), OPERATOR_JOB_STATUSES);
        List<WorkRecord> records = workRecords.findByBookingOperatorId(operator.getId());
        double thisWeekHours = records.stream().filter(item -> !item.getBooking().getBookingDate().isBefore(weekStart)
                        && !item.getBooking().getBookingDate().isAfter(today))
                .mapToDouble(WorkRecord::getHoursWorked).sum();
        double monthHours = records.stream().filter(item -> !item.getBooking().getBookingDate().isBefore(monthStart)
                        && !item.getBooking().getBookingDate().isAfter(today))
                .mapToDouble(WorkRecord::getHoursWorked).sum();
        Equipment machine = operator.getAssignedEquipment();
        Map<String, Object> assignedMachine = machine == null ? Map.of() : Map.of(
                "id", machine.getId(), "name", machine.getName(), "currentEngineHours", machine.getCurrentEngineHours(),
                "hoursUntilService", Math.max(0, machine.getLastServiceHours() + machine.getServiceIntervalHours()
                        - machine.getCurrentEngineHours()));
        long completedThisWeek = assigned.stream().filter(job -> job.getStatus() == BookingStatus.COMPLETED
                        && !job.getBookingDate().isBefore(weekStart) && !job.getBookingDate().isAfter(today)).count();
        BigDecimal earned = BigDecimal.valueOf(monthHours).multiply(operator.getHourlyRate());
        return Map.of("jobsToday", assigned.stream().filter(job -> job.getBookingDate().equals(today)
                        && job.getStatus() != BookingStatus.COMPLETED).count(),
                "completedThisWeek", completedThisWeek, "hoursThisWeek", thisWeekHours,
                "earningsThisMonth", earned, "assignedMachine", assignedMachine);
    }

    private Booking assignedBooking(long id) {
        Booking booking = bookings.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Job not found"));
        if (booking.getOperator() == null || !booking.getOperator().getId().equals(currentOperator().getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Job not found");
        }
        return booking;
    }

    private Operator currentOperator() {
        return operators.findByUserId(currentUser.user().getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Operator profile not found"));
    }

    private void addHistory(Booking booking, String note) {
        BookingStatusHistory event = new BookingStatusHistory();
        event.setBooking(booking);
        event.setStatus(booking.getStatus());
        event.setNote(note);
        history.save(event);
    }

    private String safeImageExtension(String filename, String contentType) {
        String lowerName = filename == null ? "" : filename.toLowerCase(Locale.ROOT);
        if (lowerName.endsWith(".png")) return ".png";
        if (lowerName.endsWith(".gif")) return ".gif";
        if (lowerName.endsWith(".bmp")) return ".bmp";
        if (contentType.equalsIgnoreCase("image/png")) return ".png";
        if (contentType.equalsIgnoreCase("image/gif")) return ".gif";
        if (contentType.equalsIgnoreCase("image/bmp")) return ".bmp";
        return ".jpg";
    }

    private <T> PageResponse<T> slice(List<T> values, int page, int size) {
        if (page < 0 || size < 1 || size > 100) throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid pagination values");
        int start = Math.min(page * size, values.size());
        int end = Math.min(start + size, values.size());
        return new PageResponse<>(values.subList(start, end), page, size, values.size(),
                values.isEmpty() ? 0 : (int) Math.ceil((double) values.size() / size));
    }
}
