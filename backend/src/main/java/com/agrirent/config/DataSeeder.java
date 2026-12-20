package com.agrirent.config;

import com.agrirent.entity.*;
import com.agrirent.entity.DomainEnums.*;
import com.agrirent.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedDemoData(UserRepository users, FarmerRepository farmers, FarmFieldRepository fields,
                                   EquipmentRepository equipment, OperatorRepository operators,
                                   BookingRepository bookings, BookingStatusHistoryRepository history,
                                   ScheduleRepository schedules, WorkRecordRepository workRecords,
                                   BillRepository bills, PaymentRepository payments, DieselRecordRepository diesel,
                                   InventoryRepository inventory, ToolRentalRepository rentals,
                                   MaintenanceRepository maintenance, PasswordEncoder encoder) {
        return args -> {
            if (users.count() > 0) return;

            AppUser farmerUser = user(users, encoder, "Ravi Patil", "9876543210", null, "farmer123", Role.FARMER);
            Farmer farmer = new Farmer();
            farmer.setUser(farmerUser);
            farmer.setVillage("Shirur");
            farmer.setPreferredLanguage(Language.EN);
            farmers.save(farmer);

            FarmField field = new FarmField();
            field.setFarmer(farmer);
            field.setPlotName("Sugarcane Field");
            field.setAreaAcres(5);
            field.setCropType("Sugarcane");
            field.setNotes("Demo field");
            fields.save(field);

            user(users, encoder, "Manager", null, "admin@agrirent.com", "admin123", Role.ADMIN);
            AppUser operatorUser = user(users, encoder, "Kumar", "9123456780", null, "operator123", Role.OPERATOR);

            Equipment tractor1 = machine(equipment, "Tractor 1 (Mahindra 575 DI)", EquipmentType.TRACTOR,
                    EquipmentStatus.AVAILABLE, 650, 850, 1248.6, 1500, 0, null, null);
            Equipment tractor2 = machine(equipment, "Tractor 2 (John Deere 5310)", EquipmentType.TRACTOR,
                    EquipmentStatus.BOOKED, 720, 950, 1465, 1500, 0, LocalDate.now().plusDays(2), null);
            Equipment tractor3 = machine(equipment, "Tractor 3 (Swaraj 744 FE)", EquipmentType.TRACTOR,
                    EquipmentStatus.UNDER_MAINTENANCE, 600, 800, 1512, 1500, 0, null, null);
            Equipment seedDrill = machine(equipment, "Seed Drill (Dasmesh 9-Tyne)", EquipmentType.SEED_DRILL,
                    EquipmentStatus.AVAILABLE, 0, 550, 410, 600, 0, null, null);
            Equipment combine = machine(equipment, "Combine Harvester (Kartar 4000)", EquipmentType.HARVESTER,
                    EquipmentStatus.BOOKED, 0, 1850, 890, 1000, 0, LocalDate.now().plusDays(3), null);
            Equipment sprayer = machine(equipment, "Battery Sprayer (16L)", EquipmentType.SMALL_TOOL,
                    EquipmentStatus.AVAILABLE, 250, 0, 0, 100, 0, null, bd(1000));
            machine(equipment, "Water Pump (Honda WB30X)", EquipmentType.SMALL_TOOL,
                    EquipmentStatus.AVAILABLE, 450, 0, 0, 100, 0, null, bd(1500));

            Operator operator = new Operator();
            operator.setUser(operatorUser);
            operator.setAssignedEquipment(tractor1);
            operator.setHourlyRate(bd(180));
            operator.setAvailable(true);
            operator = operators.save(operator);

            LocalDate yesterday = LocalDate.now().minusDays(1);
            Booking completed = booking(bookings, history, farmer, field, tractor1, operator,
                    yesterday, "08:00 AM", 3, BookingStatus.COMPLETED, "Seeded completed job", "2048");
            WorkRecord work = new WorkRecord();
            work.setBooking(completed);
            work.setStartEngineHour(1240);
            work.setEndEngineHour(1243.5);
            work.setHoursWorked(3.5);
            work.setActualAcres(3);
            work.setFarmerConfirmed(true);
            work.setConfirmationCode("2048");
            work.setSubmittedAt(Instant.now().minusSeconds(3600));
            work = workRecords.save(work);
            DieselRecord fuel = new DieselRecord();
            fuel.setEquipment(tractor1);
            fuel.setBooking(completed);
            fuel.setLitres(bd(20));
            fuel.setCostPerLitre(bd(20));
            fuel.setTotal(bd(400));
            fuel.setDate(yesterday);
            fuel.setBilledToFarmer(true);
            diesel.save(fuel);
            Bill bill = new Bill();
            bill.setBooking(completed);
            bill.setWorkRecord(work);
            bill.setRentalAmount(bd(2275));
            bill.setDieselAmount(bd(400));
            bill.setTotalAmount(bd(2675));
            bill.setStatus(BillStatus.PAID);
            bill = bills.save(bill);
            Payment payment = new Payment();
            payment.setBill(bill);
            payment.setAmount(bd(2675));
            payment.setMethod(PaymentMethod.UPI);
            payments.save(payment);

            Booking completedSeedDrill = booking(bookings, history, farmer, field, seedDrill, null,
                    yesterday, "01:00 PM", 2, BookingStatus.COMPLETED, "Seeded completed seed drill job", "2049");
            WorkRecord seedDrillWork = new WorkRecord();
            seedDrillWork.setBooking(completedSeedDrill);
            seedDrillWork.setStartEngineHour(410);
            seedDrillWork.setEndEngineHour(412);
            seedDrillWork.setHoursWorked(2);
            seedDrillWork.setActualAcres(2);
            seedDrillWork.setFarmerConfirmed(false);
            seedDrillWork.setConfirmationCode("2049");
            seedDrillWork = workRecords.save(seedDrillWork);
            DieselRecord seedDrillFuel = new DieselRecord();
            seedDrillFuel.setEquipment(seedDrill);
            seedDrillFuel.setBooking(completedSeedDrill);
            seedDrillFuel.setLitres(bd(5));
            seedDrillFuel.setCostPerLitre(bd(96));
            seedDrillFuel.setTotal(bd(480));
            seedDrillFuel.setDate(yesterday);
            seedDrillFuel.setBilledToFarmer(false);
            diesel.save(seedDrillFuel);
            Bill pendingBill = new Bill();
            pendingBill.setBooking(completedSeedDrill);
            pendingBill.setWorkRecord(seedDrillWork);
            pendingBill.setRentalAmount(bd(1100));
            pendingBill.setDieselAmount(bd(0));
            pendingBill.setTotalAmount(bd(1100));
            pendingBill.setStatus(BillStatus.UNPAID);
            bills.save(pendingBill);

            Booking assigned = booking(bookings, history, farmer, field, tractor2, operator,
                    LocalDate.now().plusDays(1), "09:00 AM", 2, BookingStatus.ASSIGNED,
                    "Upcoming tractor job", "2050");
            Schedule schedule = new Schedule();
            schedule.setBooking(assigned);
            schedule.setEquipment(tractor2);
            schedule.setOperator(operator);
            schedule.setStartDateTime(LocalDateTime.of(assigned.getBookingDate(), java.time.LocalTime.of(9, 0)));
            schedule.setEndDateTime(schedule.getStartDateTime().plusHours(2));
            schedules.save(schedule);
            Booking pending = booking(bookings, history, farmer, field, seedDrill, null,
                    LocalDate.now().plusDays(2), "01:00 PM", 2, BookingStatus.PENDING,
                    "Pending seed drill request", "2051");

            Maintenance service = new Maintenance();
            service.setEquipment(tractor3);
            service.setType(MaintenanceType.SERVICE);
            service.setDescription("Routine service due by engine hour threshold");
            service.setUrgency(Urgency.HIGH);
            service.setStatus(MaintenanceStatus.UNDER_REPAIR);
            maintenance.save(service);

            for (Object[] part : List.of(
                    new Object[]{"Oil Filter", 3, 5, bd(450)},
                    new Object[]{"Hydraulic Hose", 8, 4, bd(1200)},
                    new Object[]{"Air Filter", 2, 4, bd(650)})) {
                InventoryItem item = new InventoryItem();
                item.setPartName((String) part[0]);
                item.setQuantity((Integer) part[1]);
                item.setMinQuantity((Integer) part[2]);
                item.setUnitPrice((BigDecimal) part[3]);
                inventory.save(item);
            }

            ToolRental rental = new ToolRental();
            rental.setFarmer(farmer);
            rental.setEquipment(sprayer);
            rental.setRentedDate(LocalDate.now().minusDays(1));
            rental.setDueDate(LocalDate.now().plusDays(2));
            rental.setDepositAmount(bd(1000));
            rental.setLateFee(bd(0));
            rental.setDamageCharge(bd(0));
            rental.setStatus(RentalStatus.RENTED);
            rentals.save(rental);
        };
    }

    private AppUser user(UserRepository users, PasswordEncoder encoder, String name, String phone, String email,
                         String password, Role role) {
        AppUser user = new AppUser();
        user.setName(name);
        user.setPhone(phone);
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(password));
        user.setRole(role);
        user.setActive(true);
        return users.save(user);
    }

    private Equipment machine(EquipmentRepository repository, String name, EquipmentType type, EquipmentStatus status,
                              double perHour, double perAcre, double currentHours, double serviceInterval,
                              double lastService, LocalDate nextAvailable, BigDecimal deposit) {
        Equipment item = new Equipment();
        item.setName(name);
        item.setType(type);
        item.setStatus(status);
        item.setRatePerHour(bd(perHour));
        item.setRatePerAcre(bd(perAcre));
        item.setCurrentEngineHours(currentHours);
        item.setServiceIntervalHours(serviceInterval);
        item.setLastServiceHours(lastService);
        item.setNextAvailableDate(nextAvailable);
        item.setSecurityDeposit(deposit);
        item.setDieselBilledToFarmer(true);
        return repository.save(item);
    }

    private Booking booking(BookingRepository bookings, BookingStatusHistoryRepository history, Farmer farmer,
                            FarmField field, Equipment machine, Operator operator, LocalDate date, String slot,
                            double acres, BookingStatus status, String note, String confirmationCode) {
        Booking booking = new Booking();
        booking.setFarmer(farmer);
        booking.setField(field);
        booking.setEquipment(machine);
        booking.setOperator(operator);
        booking.setBookingDate(date);
        booking.setTimeSlot(slot);
        booking.setDeclaredAcres(acres);
        booking.setStatus(status);
        booking.setNotes(note);
        booking.setConfirmationCode(confirmationCode);
        booking = bookings.save(booking);
        BookingStatusHistory event = new BookingStatusHistory();
        event.setBooking(booking);
        event.setStatus(status);
        event.setNote(note);
        history.save(event);
        return booking;
    }

    private BigDecimal bd(double value) {
        return BigDecimal.valueOf(value);
    }
}
