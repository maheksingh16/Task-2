
package com.mahek.atmate.controller;

import com.mahek.atmate.ATM;
import com.mahek.atmate.Account;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class AuthController {

    private final ATM atm;

    public AuthController(ATM atm) {
        this.atm = atm;
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String userId = request.get("userId");
        String pin = request.get("pin");

        if (userId == null || userId.isBlank()
                || pin == null || pin.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", "User ID and PIN are required")
            );
        }

        Account account = atm.authenticate(userId, pin);

        if (account == null) {

            String message = atm.isLocked(userId)
                    ? "Account locked after 3 incorrect attempts"
                    : "Invalid user ID or PIN";

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", message));
        }

        // Store logged-in user in session
        session.setAttribute("loggedInUserId", userId);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login successful",
                        "userId", account.getUserId(),
                        "holderName", account.getHolderName(),
                        "balance", account.getBalance()
                )
        );
    }

    // GET LOGGED-IN USER
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(HttpSession session) {

        String userId = (String) session.getAttribute("loggedInUserId");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please log in first"));
        }

        Account account = atm.getAccount(userId);

        return ResponseEntity.ok(
                Map.of(
                        "userId", account.getUserId(),
                        "holderName", account.getHolderName(),
                        "balance", account.getBalance()
                )
        );
    }

    // LOGOUT
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {

        session.invalidate();

        return ResponseEntity.ok(
                Map.of("message", "Logged out successfully")
        );
    }
}
