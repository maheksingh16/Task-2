
package com.mahek.atmate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class Transaction {

    private String transactionId;
    private String type;
    private BigDecimal amount;
    private String timestamp;
    private String description;

    public Transaction(String type, BigDecimal amount,
                       String description) {

        this.transactionId = "TXN-" + UUID.randomUUID();
        this.type = type;
        this.amount = amount;
        this.description = description;
        this.timestamp = LocalDateTime.now().toString();
    }

    public String getTransactionId() {
        return transactionId;
    }

    public String getType() {
        return type;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public String getDescription() {
        return description;
    }
}
