
package com.mahek.atmate.controller;

import com.mahek.atmate.ATM;
import com.mahek.atmate.Transaction;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/atm")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class ATMController {

    private final ATM atm;

    public ATMController(ATM atm) {
        this.atm = atm;
    }

    // Get currently logged-in user
    private String getUserId(HttpSession session) {

        return (String) session.getAttribute("loggedInUserId");
    }

    // Create error response
    private ResponseEntity<?> error(
            HttpStatus status, String message) {

        return ResponseEntity.status(status)
                .body(Map.of("error", message));
    }

    // Convert amount text into BigDecimal
    private BigDecimal parseAmount(String amount) {

        if (amount == null || amount.isBlank()) {
            throw new IllegalArgumentException(
                    "Amount is required"
            );
        }

        try {
            return new BigDecimal(amount);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(
                    "Please enter a valid amount"
            );
        }
    }

    // CHECK BALANCE
    @GetMapping("/balance")
    public ResponseEntity<?> getBalance(HttpSession session) {

        String userId = getUserId(session);

        if (userId == null) {
            return error(HttpStatus.UNAUTHORIZED,
                    "Please log in first");
        }

        return ResponseEntity.ok(
                Map.of(
                        "userId", userId,
                        "balance", atm.getBalance(userId)
                )
        );
    }

    // DEPOSIT
    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String userId = getUserId(session);

        if (userId == null) {
            return error(HttpStatus.UNAUTHORIZED,
                    "Please log in first");
        }

        try {
            BigDecimal amount = parseAmount(request.get("amount"));

            Transaction transaction =
                    atm.deposit(userId, amount);

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Deposit successful",
                            "transaction", transaction,
                            "balance", atm.getBalance(userId)
                    )
            );

        } catch (IllegalArgumentException |
                 IllegalStateException e) {

            return error(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    // WITHDRAW
    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String userId = getUserId(session);

        if (userId == null) {
            return error(HttpStatus.UNAUTHORIZED,
                    "Please log in first");
        }

        try {
            BigDecimal amount = parseAmount(request.get("amount"));

            Transaction transaction =
                    atm.withdraw(userId, amount);

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Withdrawal successful",
                            "transaction", transaction,
                            "balance", atm.getBalance(userId)
                    )
            );

        } catch (IllegalArgumentException |
                 IllegalStateException e) {

            return error(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    // TRANSFER
    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String senderId = getUserId(session);

        if (senderId == null) {
            return error(HttpStatus.UNAUTHORIZED,
                    "Please log in first");
        }

        try {
            String receiverId = request.get("recipientUserId");

            if (receiverId == null || receiverId.isBlank()) {
                throw new IllegalArgumentException(
                        "Recipient ID is required"
                );
            }

            BigDecimal amount = parseAmount(request.get("amount"));

            Transaction transaction =
                    atm.transfer(senderId, receiverId, amount);

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Transfer successful",
                            "transaction", transaction,
                            "balance", atm.getBalance(senderId)
                    )
            );

        } catch (IllegalArgumentException |
                 IllegalStateException e) {

            return error(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    // TRANSACTION HISTORY
    @GetMapping("/transactions")
    public ResponseEntity<?> getTransactions(HttpSession session) {

        String userId = getUserId(session);

        if (userId == null) {
            return error(HttpStatus.UNAUTHORIZED,
                    "Please log in first");
        }

        List<Transaction> transactions =
                atm.getTransactions(userId);

        return ResponseEntity.ok(transactions);
    }
}
