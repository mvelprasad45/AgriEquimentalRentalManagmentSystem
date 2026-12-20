package com.agrirent.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;
import java.time.format.DateTimeParseException;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class TimeSlots {
    private static final Pattern TIME = Pattern.compile("(\\d{1,2}:\\d{2}\\s*(?:AM|PM)?)", Pattern.CASE_INSENSITIVE);
    private static final DateTimeFormatter CLOCK = new DateTimeFormatterBuilder()
            .parseCaseInsensitive().appendPattern("h:mm a").toFormatter(Locale.ENGLISH);

    private TimeSlots() {}

    public static LocalDateTime start(LocalDate date, String slot) {
        Matcher matcher = TIME.matcher(slot);
        if (!matcher.find()) return date.atTime(LocalTime.of(8, 0));
        String text = matcher.group(1).trim().toUpperCase(Locale.ENGLISH);
        try {
            LocalTime time = text.endsWith("AM") || text.endsWith("PM")
                    ? LocalTime.parse(text, CLOCK)
                    : LocalTime.parse(text, DateTimeFormatter.ofPattern("H:mm"));
            return date.atTime(time);
        } catch (DateTimeParseException exception) {
            return date.atTime(LocalTime.of(8, 0));
        }
    }

    public static LocalDateTime end(LocalDate date, String slot) {
        return start(date, slot).plusHours(2);
    }

    public static boolean overlaps(LocalDate dateA, String slotA, LocalDate dateB, String slotB) {
        LocalDateTime startA = start(dateA, slotA);
        LocalDateTime endA = end(dateA, slotA);
        LocalDateTime startB = start(dateB, slotB);
        LocalDateTime endB = end(dateB, slotB);
        return startA.isBefore(endB) && endA.isAfter(startB);
    }
}
