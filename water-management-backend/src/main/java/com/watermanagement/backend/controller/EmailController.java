package com.watermanagement.backend.controller;

import com.watermanagement.backend.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(origins = "*")
public class EmailController {

    private final EmailService emailService;

    public EmailController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/test")
    public ResponseEntity<?> sendTestEmail(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Target email address is required."));
        }

        try {
            emailService.sendTestEmail(email.trim());
            return ResponseEntity.ok(Map.of("message", "Water Management System - Test email dispatched successfully to " + email));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "message", "Failed to send test email: " + e.getMessage(),
                    "error", e.getClass().getSimpleName()
            ));
        }
    }
}
