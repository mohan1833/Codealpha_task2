package com.watermanagement.backend.security;

import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class SecurityUtils {

    private final UserRepository userRepository;

    public SecurityUtils(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        String email = auth.getName();
        return userRepository.findByEmailIgnoreCase(email != null ? email.trim() : "")
                .orElseGet(() -> userRepository.findByEmail(email).orElse(null));
    }

    public String getCurrentCommunityName() {
        User user = getAuthenticatedUser();
        if (user == null) {
            return null;
        }
        return user.getCommunityName();
    }
}
