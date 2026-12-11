
package com.mahek.atmate;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;

@Service
public class ATM {

    private final Bank bank;

    // Constructor injection
    public ATM(Bank bank) {
        this.bank = bank;
    }

    // Login authentication
    public Account authenticate(String userId, String pin) {
        return bank.authenticate(userId, pin);
    }

    // Check whether account is locked
    public boolean isLocked(String userId) {
        return bank.isLocked(userId);
    }

    // Get account details
    public Account getAccount(String userId) {
        return bank.getAccount(userId);
    }

    // Check balance
    public BigDecimal getBalance(String userId) {
        return bank.getAccount(userId).getBalance();
    }

    // View transaction history
    public ArrayList<Transaction> getTransactions(String userId) {
        return bank.getAccount(userId).getTransactions();
    }

    // Validate amount
    private BigDecimal validateAmount(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Amount must be greater than zero"
            );
        }

        try {
            return amount.setScale(2, RoundingMode.UNNECESSARY);
        } catch (ArithmeticException e) {
            throw new IllegalArgumentException(
                    "Maximum two decimal places allowed"
            );
        }
    }

    // Deposit money
    public Transaction deposit(String userId, BigDecimal amount) {

        amount = validateAmount(amount);

        Account account = bank.getAccount(userId);

        account.deposit(amount);

        Transaction transaction = new Transaction(
                "DEPOSIT",
                amount,
                "Money deposited successfully"
        );

        account.addTransaction(transaction);

        return transaction;
    }

    // Withdraw money
    public Transaction withdraw(String userId, BigDecimal amount) {

        amount = validateAmount(amount);

        Account account = bank.getAccount(userId);

        account.withdraw(amount);

        Transaction transaction = new Transaction(
                "WITHDRAWAL",
                amount,
                "Money withdrawn successfully"
        );

        account.addTransaction(transaction);

        return transaction;
    }

    // Transfer money
    public synchronized Transaction transfer(
            String senderId,
            String receiverId,
            BigDecimal amount) {

        amount = validateAmount(amount);

        if (senderId.equals(receiverId)) {
            throw new IllegalArgumentException(
                    "Cannot transfer to the same account"
            );
        }

        Account sender = bank.getAccount(senderId);
        Account receiver = bank.getAccount(receiverId);

        // Withdraw from sender
        sender.withdraw(amount);

        // Deposit into receiver
        receiver.deposit(amount);

        Transaction sent = new Transaction(
                "TRANSFER_SENT",
                amount,
                "Transferred to " + receiverId
        );

        Transaction received = new Transaction(
                "TRANSFER_RECEIVED",
                amount,
                "Received from " + senderId
        );

        sender.addTransaction(sent);
        receiver.addTransaction(received);

        return sent;
    }
}
