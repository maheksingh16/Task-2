package com.mahek.atmate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class ChatbotService {

    private final ATM atm;
    private final RestClient restClient;

    public ChatbotService(
            ATM atm,
            @Value("${atm.ai-service.url:http://127.0.0.1:8001}")
            String aiServiceUrl) {

        this.atm = atm;
        this.restClient = RestClient.create(aiServiceUrl);
    }

    public String ask(String userId, String message) {

        // Java gets account details using the authenticated user's ID.
        Account account = atm.getAccount(userId);

        if (account == null) {
            throw new IllegalStateException("Account not found.");
        }

        StringBuilder context = new StringBuilder();

        context.append("Account holder: ")
                .append(account.getHolderName()).append("\n");

        context.append("Current balance: ₹")
                .append(atm.getBalance(userId)).append("\n");

        // Give the AI only the latest 10 transactions.
        List<Transaction> transactions = atm.getTransactions(userId);

        context.append("\nRecent transactions:\n");

        int start = Math.max(0, transactions.size() - 10);

        for (int i = start; i < transactions.size(); i++) {
            Transaction transaction = transactions.get(i);

            context.append("- ")
                    .append(transaction.getTimestamp())
                    .append(" | ")
                    .append(transaction.getType())
                    .append(" | ₹")
                    .append(transaction.getAmount())
                    .append(" | ")
                    .append(transaction.getDescription())
                    .append("\n");
        }

        // Java sends the message and verified account context to Python.
        Map<String, String> request = Map.of(
                "message", message,
                "account_context", context.toString()
        );

        Map<?, ?> response = restClient.post()
                .uri("/chat")
                .body(request)
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("reply") == null) {
            throw new IllegalStateException("Empty response from AI service.");
        }

        return response.get("reply").toString();
    }
}