package com.mahek.atmate.controller;

import com.mahek.atmate.ChatbotService;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class ChatController {

    private final ChatbotService chatbotService;

    public ChatController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    @PostMapping("/message")
    public ResponseEntity<Map<String, String>> sendMessage(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        // Get the user from the existing Java login session.
        String userId = (String) session.getAttribute("loggedInUserId");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Please log in first."));
        }

        String message = request == null ? null : request.get("message");

        if (message == null || message.isBlank() || message.length() > 2000) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Enter a message of up to 2000 characters."));
        }

        try {
            String reply = chatbotService.ask(userId, message);

            return ResponseEntity.ok(Map.of("reply", reply));

        } catch (RestClientException | IllegalStateException exception) {

            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of(
                            "error",
                            "AI assistant is unavailable. Please check that the Python service is running."
                    ));
        }
    }
}