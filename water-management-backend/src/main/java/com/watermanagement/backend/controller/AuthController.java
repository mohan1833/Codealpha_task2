package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.LoginRequest;
import com.watermanagement.backend.dto.LoginResponse;
import com.watermanagement.backend.dto.RegisterRequest;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.UserStatus;
import com.watermanagement.backend.repository.UserRepository;
import com.watermanagement.backend.security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final com.watermanagement.backend.service.EmailService emailService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            com.watermanagement.backend.service.EmailService emailService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    @PostMapping("/community/register")
    public String registerCommunityAdmin(@Valid @RequestBody RegisterRequest request) {

        System.out.println("========== REGISTER API HIT ==========");
        System.out.println("Email : " + request.getEmail());

        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email address is required.");
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new com.watermanagement.backend.exception.EmailAlreadyExistsException("This email is already registered. One email can be used by only one user.");
        }

        if (request.getPhoneNumber() != null) {
            String cleanPhone = request.getPhoneNumber().replaceAll("\\D", "");
            if (cleanPhone.length() != 10) {
                throw new RuntimeException("Phone number must be exactly 10 digits.");
            }
        }

        User user = new User();

        user.setFullName(request.getFullName() != null ? request.getFullName().trim() : "");
        user.setEmail(email);
        user.setPhoneNumber(request.getPhoneNumber() != null ? request.getPhoneNumber().trim() : "");
        user.setPassword(passwordEncoder.encode(request.getPassword() != null ? request.getPassword().trim() : ""));

        user.setCommunityName(request.getCommunityName() != null ? request.getCommunityName().trim() : "");
        user.setAddress(request.getAddress() != null ? request.getAddress().trim() : "");
        user.setCity(request.getCity() != null ? request.getCity().trim() : "");
        user.setState(request.getState() != null ? request.getState().trim() : "");
        user.setPincode(request.getPincode() != null ? request.getPincode().trim() : "");
        user.setTotalFlats(request.getTotalFlats() != null ? request.getTotalFlats() : 1);

        user.setRole(Role.COMMUNITY_ADMIN);
        user.setStatus(UserStatus.PENDING);

        userRepository.save(user);

        System.out.println("Community Admin Saved Successfully");

        return "Registration request sent successfully. Waiting for Super Admin approval.";
    }

    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request){

        System.out.println("LOGIN API HIT");

        String emailReq = request.getEmail() != null ? request.getEmail().trim() : "";
        User user = userRepository.findByEmailIgnoreCase(emailReq)
                .orElseGet(() -> userRepository.findByEmail(emailReq)
                        .orElseThrow(() -> new RuntimeException("Invalid Email")));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid Password");
        }
        if (user.getStatus() != UserStatus.APPROVED) {
            throw new RuntimeException("Your account is waiting for Super Admin approval.");
        }

        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(user.getEmail())
                        .password(user.getPassword())
                        .authorities("ROLE_" + user.getRole().name())
                        .build();

        String token = jwtService.generateToken(userDetails);

        return new LoginResponse(
                token,
                user.getRole().name(),
                "Login Successful",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getCommunityName()
        );
    }

    @GetMapping("/me")
    public User getMe(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            String email = jwtService.extractUsername(token);
            if (email != null) {
                return userRepository.findByEmailIgnoreCase(email.trim())
                        .orElseGet(() -> userRepository.findByEmail(email).orElse(null));
            }
        }
        return null;
    }

    @org.springframework.beans.factory.annotation.Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @PostMapping("/forgot-password")
    public String forgotPassword(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email address is required.");
        }
        User user = userRepository.findByEmailIgnoreCase(email.trim())
                .orElseGet(() -> userRepository.findByEmail(email.trim()).orElse(null));

        if (user == null) {
            throw new IllegalArgumentException("No registered user account found with email: " + email);
        }

        String resetToken = java.util.UUID.randomUUID().toString();
        user.setResetToken(resetToken);
        user.setResetTokenExpiry(java.time.LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);

        String resetLink = (frontendUrl != null ? frontendUrl : "http://localhost:5173") + "/reset-password?token=" + resetToken;

        try {
            emailService.sendPasswordResetEmail(user.getEmail(), user.getFullName(), resetLink);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(AuthController.class).error("Failed to send password reset email to {}: {}", email, e.getMessage(), e);
            throw new RuntimeException("Unable to send reset email. Please try again.");
        }

        return "Password reset email sent successfully.";
    }

    @PostMapping("/reset-password")
    public String resetPassword(@RequestBody java.util.Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || token.trim().isEmpty() || newPassword == null || newPassword.trim().isEmpty()) {
            throw new IllegalArgumentException("Token and new password are required.");
        }

        User user = userRepository.findByResetToken(token.trim())
                .orElseThrow(() -> new IllegalArgumentException("Reset link is invalid or has expired. Please request a new password reset email."));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Reset link is invalid or has expired. Please request a new password reset email.");
        }

        user.setPassword(passwordEncoder.encode(newPassword.trim()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        return "Password reset successfully. You can now login with your new password.";
    }
}