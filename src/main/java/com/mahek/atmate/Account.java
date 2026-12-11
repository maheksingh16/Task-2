
package com.mahek.atmate;

import java.math.BigDecimal;
import java.util.ArrayList;

public class Account {

    private String userId;
    private String pin;
    private String holderName;
    private BigDecimal balance;

    private final ArrayList<Transaction> transactions =
            new ArrayList<>();

    // Constructor
    public Account(String userId, String pin,
                   String holderName, BigDecimal balance) {

        this.userId = userId;
        this.pin = pin;
        this.holderName = holderName;
        this.balance = balance;
    }

    // Verify PIN
    public boolean verifyPin(String enteredPin) {
        return pin.equals(enteredPin);
    }

    // Deposit money
    public synchronized void deposit(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Invalid deposit amount"
            );
        }

        balance = balance.add(amount);
    }

    // Withdraw money
    public synchronized void withdraw(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Invalid withdrawal amount"
            );
        }

        if (balance.compareTo(amount) < 0) {
            throw new IllegalStateException("Insufficient Funds");
        }

        balance = balance.subtract(amount);
    }

    // Add transaction
    public synchronized void addTransaction(Transaction transaction) {
        transactions.add(transaction);
    }

    // Get transaction history
    public synchronized ArrayList<Transaction> getTransactions() {
        return new ArrayList<>(transactions);
    }

    // Getters
    public String getUserId() {
        return userId;
    }

    public String getHolderName() {
        return holderName;
    }

    public BigDecimal getBalance() {
        return balance;
    }
}
