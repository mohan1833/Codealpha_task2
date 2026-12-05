package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    Optional<User> findByResetToken(String resetToken);

    List<User> findByRoleAndStatus(Role role, UserStatus status);

    List<User> findByRole(Role role);

    List<User> findByRoleAndCommunityName(Role role, String communityName);

    List<User> findByRoleAndCommunityNameIgnoreCase(Role role, String communityName);

    List<User> findByDeletedFalse();

    List<User> findByDeletedTrue();

    List<User> findByRoleAndStatusAndDeletedFalse(Role role, UserStatus status);

    List<User> findByRoleAndDeletedFalse(Role role);

    List<User> findByRoleAndDeletedTrue(Role role);

    List<User> findByRoleAndCommunityNameIgnoreCaseAndDeletedFalse(Role role, String communityName);
}