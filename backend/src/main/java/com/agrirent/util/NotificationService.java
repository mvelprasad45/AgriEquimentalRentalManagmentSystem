package com.agrirent.util;

import com.agrirent.entity.DomainEnums.Language;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class NotificationService {
    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    public String bookingConfirmation(String name, long bookingId, Language language, String confirmationCode) {
        String message = switch (language) {
            case HI -> "नमस्ते " + name + ", आपकी बुकिंग #" + bookingId + " प्राप्त हुई। किसान पुष्टि कोड: " + confirmationCode;
            case MR -> "नमस्कार " + name + ", तुमची बुकिंग #" + bookingId + " नोंदवली आहे. पुष्टी कोड: " + confirmationCode;
            default -> "Hello " + name + ", your booking #" + bookingId + " was received. Farmer confirmation code: " + confirmationCode;
        };
        log.info("Mock notification: {}", message);
        return message;
    }
}
