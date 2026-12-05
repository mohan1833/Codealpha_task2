package com.watermanagement.backend;

import com.watermanagement.backend.controller.AuthController;
import com.watermanagement.backend.dto.RegisterRequest;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.exception.EmailAlreadyExistsException;
import com.watermanagement.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class GlobalEmailUniquenessTest {

    @Autowired
    private AuthController authController;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("TEST 1: Register h1@gmail.com with Community A1 -> SUCCESS")
    void test1_RegisterH1CommunityA1_Success() {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("User H1");
        req.setEmail("h1@gmail.com");
        req.setPassword("Password@123");
        req.setCommunityName("Community A1");

        String result = authController.registerCommunityAdmin(req);
        assertNotNull(result);
        assertTrue(userRepository.existsByEmailIgnoreCase("h1@gmail.com"));
    }

    @Test
    @DisplayName("TEST 2: Register h1@gmail.com with Community HULK when registered in A1 -> REJECTED")
    void test2_RegisterH1CommunityHULK_Rejected() {
        // First registration in Community A1
        RegisterRequest req1 = new RegisterRequest();
        req1.setFullName("User H1");
        req1.setEmail("h1@gmail.com");
        req1.setPassword("Password@123");
        req1.setCommunityName("Community A1");
        authController.registerCommunityAdmin(req1);

        // Attempt registration with same email in Community HULK
        RegisterRequest req2 = new RegisterRequest();
        req2.setFullName("User H1 Hulk");
        req2.setEmail("h1@gmail.com");
        req2.setPassword("Password@123");
        req2.setCommunityName("Community HULK");

        EmailAlreadyExistsException ex = assertThrows(EmailAlreadyExistsException.class, () -> {
            authController.registerCommunityAdmin(req2);
        });

        assertEquals("This email is already registered. One email can be used by only one user.", ex.getMessage());
    }

    @Test
    @DisplayName("TEST 3: Register H1@gmail.com when h1@gmail.com exists -> REJECTED")
    void test3_RegisterUpperH1_Rejected() {
        RegisterRequest req1 = new RegisterRequest();
        req1.setFullName("User H1");
        req1.setEmail("h1@gmail.com");
        req1.setPassword("Password@123");
        req1.setCommunityName("Community A1");
        authController.registerCommunityAdmin(req1);

        RegisterRequest req2 = new RegisterRequest();
        req2.setFullName("User H1 Upper");
        req2.setEmail("H1@gmail.com");
        req2.setPassword("Password@123");
        req2.setCommunityName("Community HULK");

        assertThrows(EmailAlreadyExistsException.class, () -> {
            authController.registerCommunityAdmin(req2);
        });
    }

    @Test
    @DisplayName("TEST 4: Register ' h1@gmail.com ' when h1@gmail.com exists -> REJECTED")
    void test4_RegisterPaddedH1_Rejected() {
        RegisterRequest req1 = new RegisterRequest();
        req1.setFullName("User H1");
        req1.setEmail("h1@gmail.com");
        req1.setPassword("Password@123");
        req1.setCommunityName("Community A1");
        authController.registerCommunityAdmin(req1);

        RegisterRequest req2 = new RegisterRequest();
        req2.setFullName("User H1 Padded");
        req2.setEmail("  h1@gmail.com  ");
        req2.setPassword("Password@123");
        req2.setCommunityName("Community HULK");

        assertThrows(EmailAlreadyExistsException.class, () -> {
            authController.registerCommunityAdmin(req2);
        });
    }

    @Test
    @DisplayName("TEST 5: Register h2@gmail.com -> SUCCESS")
    void test5_RegisterH2_Success() {
        RegisterRequest req1 = new RegisterRequest();
        req1.setFullName("User H1");
        req1.setEmail("h1@gmail.com");
        req1.setPassword("Password@123");
        req1.setCommunityName("Community A1");
        authController.registerCommunityAdmin(req1);

        RegisterRequest req2 = new RegisterRequest();
        req2.setFullName("User H2");
        req2.setEmail("h2@gmail.com");
        req2.setPassword("Password@123");
        req2.setCommunityName("Community HULK");

        String result = authController.registerCommunityAdmin(req2);
        assertNotNull(result);
        assertTrue(userRepository.existsByEmailIgnoreCase("h2@gmail.com"));
    }

    @Test
    @DisplayName("TEST 6: Update user email to an existing user's email -> REJECTED by existsByEmailIgnoreCase check")
    void test6_UpdateUserEmailToExisting_Rejected() {
        User u1 = new User();
        u1.setFullName("User One");
        u1.setEmail("user1@gmail.com");
        userRepository.save(u1);

        User u2 = new User();
        u2.setFullName("User Two");
        u2.setEmail("user2@gmail.com");
        userRepository.save(u2);

        // Attempting to update u2's email to user1@gmail.com
        String newEmail = "  USER1@gmail.com  ".trim().toLowerCase();
        boolean exists = userRepository.existsByEmailIgnoreCase(newEmail);
        assertTrue(exists, "Target email user1@gmail.com already belongs to user 1");
    }

    @Test
    @DisplayName("TEST 7: Database Unique Constraint prevents direct duplicate user save")
    void test7_DatabaseUniqueConstraint_Enforced() {
        User u1 = new User();
        u1.setFullName("First User");
        u1.setEmail("unique@domain.com");
        userRepository.saveAndFlush(u1);

        User u2 = new User();
        u2.setFullName("Second User");
        u2.setEmail("UNIQUE@domain.com");

        assertThrows(DataIntegrityViolationException.class, () -> {
            userRepository.saveAndFlush(u2);
        });
    }

    @Test
    @DisplayName("TEST 8: User keeps own email during profile update -> ALLOWED")
    void test8_UserKeepsOwnEmail_Allowed() {
        User u1 = new User();
        u1.setFullName("User One");
        u1.setEmail("user1@gmail.com");
        u1 = userRepository.saveAndFlush(u1);

        u1.setFullName("User One Updated Name");
        u1.setEmail("USER1@gmail.com");
        User updated = userRepository.saveAndFlush(u1);

        assertEquals("user1@gmail.com", updated.getEmail());
        assertEquals("User One Updated Name", updated.getFullName());
    }
}
