package com.watermanagement.backend.config;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RazorpayConfig {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    @Value("${razorpay.webhook.secret:}")
    private String webhookSecret;

    public String getKeyId() {
        return keyId;
    }

    public String getKeySecret() {
        return keySecret;
    }

    public String getWebhookSecret() {
        return webhookSecret;
    }

    @Bean
    public RazorpayClient razorpayClient() throws RazorpayException {

        if (keyId == null || keyId.trim().isEmpty()) {
            throw new IllegalStateException(
                    "RAZORPAY_KEY_ID is not configured."
            );
        }

        if (keySecret == null || keySecret.trim().isEmpty()) {
            throw new IllegalStateException(
                    "RAZORPAY_KEY_SECRET is not configured."
            );
        }

        return new RazorpayClient(keyId, keySecret);
    }
}