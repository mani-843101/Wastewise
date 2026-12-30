package com.wastewise.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

public final class TicketNumberGenerator {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private TicketNumberGenerator() {}

    public static String nextTicketNumber() {
        String datePart = LocalDate.now().format(DATE_FMT);
        int randomPart = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "WW-" + datePart + "-" + randomPart;
    }
}
