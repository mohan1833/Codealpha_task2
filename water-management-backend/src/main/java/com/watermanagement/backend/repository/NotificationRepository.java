package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(Long userId);
    long countByUserIdAndIsReadFalse(Long userId);
    List<Notification> findByCommunityNameOrderByCreatedAtDesc(String communityName);
    List<Notification> findByCommunityNameAndCategoryOrderByCreatedAtDesc(String communityName, String category);
    List<Notification> findByCategoryOrderByCreatedAtDesc(String category);
    List<Notification> findAllByOrderByCreatedAtDesc();
}
