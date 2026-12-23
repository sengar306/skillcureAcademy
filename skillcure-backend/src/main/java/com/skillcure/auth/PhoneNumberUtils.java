package com.skillcure.auth;

public final class PhoneNumberUtils {

    private PhoneNumberUtils() {}

    public static String normalize(String rawPhone) {
        if (rawPhone == null) {
            throw new IllegalArgumentException("Mobile number is required.");
        }
        String digits = rawPhone.replaceAll("[^0-9]", "");
        if (digits.length() == 10) {
            return "+91" + digits;
        }
        if (digits.length() == 12 && digits.startsWith("91")) {
            return "+" + digits;
        }
        if (digits.length() >= 10 && digits.length() <= 15) {
            return "+" + digits;
        }
        throw new IllegalArgumentException("Please enter a valid 10-digit mobile number or international format.");
    }
}

