
package com.mahek.atmate;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class Bank {

    private final Map<String, Account> accounts =
            new ConcurrentHashMap<>();

    // Track incorrect login attempts
    private final Map<String, Integer> failedAttempts =
            new ConcurrentHashMap<>();

    // Track locked accounts
    private final Map<String, Boolean> lockedUsers =
            new ConcurrentHashMap<>();

    public Bank() {

        // Demo accounts
        Account account1 = new Account(
                "USER101",
                "1234",
                "Mahek",
                new BigDecimal("10000.00")
        );

        Account account2 = new Account(
                "USER102",
                "5678",
                "Aarav",
                new BigDecimal("5000.00")
        );

        accounts.put(account1.getUserId(), account1);
        accounts.put(account2.getUserId(), account2);
    }

    // Authenticate customer
    public synchronized Account authenticate(
            String userId, String pin) {

        if (userId == null || pin == null ||
                userId.isBlank() || pin.isBlank()) {
            return null;
        }

        // Check whether account is already locked
        if (isLocked(userId)) {
            return null;
        }

        Account account = accounts.get(userId);

        if (account == null) {
            return null;
        }

        // Check PIN
        if (account.verifyPin(pin)) {

            // Reset attempts after successful login
            failedAttempts.remove(userId);

            return account;
        }

        // Increase incorrect attempts
        int attempts = failedAttempts.merge(
                userId, 1, Integer::sum
        );

        // Lock after 3 incorrect attempts
        if (attempts >= 3) {
            lockedUsers.put(userId, true);
        }

        return null;
    }

    // Check whether account is locked
    public boolean isLocked(String userId) {
        return Boolean.TRUE.equals(lockedUsers.get(userId));
    }

    // Find account using user ID
    public Account getAccount(String userId) {

        Account account = accounts.get(userId);

        if (account == null) {
            throw new IllegalArgumentException(
                    "Account not found"
            );
        }

        return account;
    }
}
