package com.watermanagement.backend.config;

import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.UserStatus;
import com.watermanagement.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (userRepository.findByEmail("superadmin@water.com").isEmpty()) {

            User admin = new User();

            admin.setFullName("Super Admin");
            admin.setEmail("superadmin@water.com");
            admin.setPhoneNumber("9999999999");
            admin.setPassword(passwordEncoder.encode("Admin@123"));

            admin.setRole(Role.SUPER_ADMIN);
            admin.setStatus(UserStatus.APPROVED);

            userRepository.save(admin);

            System.out.println("Super Admin Created Successfully");
        }
    }
}