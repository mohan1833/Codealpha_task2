package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.NotificationDto;
import com.watermanagement.backend.entity.Notification;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.NotificationRepository;
import com.watermanagement.backend.repository.UserRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.NotificationService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public NotificationServiceImpl(NotificationRepository notificationRepository, UserRepository userRepository, SecurityUtils securityUtils) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
    }

    @Override
    public NotificationDto createNotification(Long userId, Long householdId, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setHouseholdId(householdId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);

        if (userId != null) {
            userRepository.findById(userId).ifPresent(u -> notification.setCommunityName(u.getCommunityName()));
        }
        if (notification.getCommunityName() == null) {
            User current = securityUtils.getAuthenticatedUser();
            if (current != null) {
                notification.setCommunityName(current.getCommunityName());
            }
        }

        Notification saved = notificationRepository.save(notification);
        return mapToDto(saved);
    }

    @Override
    public NotificationDto broadcastAnnouncement(String communityName, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type != null ? type : "ANNOUNCEMENT");
        notification.setCategory("ANNOUNCEMENT");
        notification.setStatus("BROADCAST");
        notification.setCommunityName(communityName);
        notification.setIsRead(false);

        Notification saved = notificationRepository.save(notification);
        return mapToDto(saved);
    }

    @jakarta.annotation.PostConstruct
    public void backfillCommunityNames() {
        try {
            List<Notification> notifs = notificationRepository.findAll();
            for (Notification n : notifs) {
                boolean updated = false;
                if ((n.getCommunityName() == null || n.getCommunityName().trim().isEmpty()) && n.getUserId() != null) {
                    User u = userRepository.findById(n.getUserId()).orElse(null);
                    if (u != null && u.getCommunityName() != null && !u.getCommunityName().trim().isEmpty()) {
                        n.setCommunityName(u.getCommunityName());
                        updated = true;
                    }
                    if ((n.getResidentName() == null || n.getResidentName().trim().isEmpty() || "Resident".equalsIgnoreCase(n.getResidentName())) && u != null) {
                        n.setResidentName(u.getFullName() != null ? u.getFullName() : u.getEmail());
                        updated = true;
                    }
                }
                if (updated) {
                    notificationRepository.save(n);
                }
            }
        } catch (Exception e) {
            // Ignore if database table empty during bootstrap
        }
    }

    @Override
    public NotificationDto submitComplaint(Long userId, String residentName, String flatNumber, String communityName, String title, String message, String category) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setResidentName(residentName);
        notification.setFlatNumber(flatNumber);
        notification.setCommunityName(communityName);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType("COMPLAINT");
        notification.setCategory(category != null ? category : "COMPLAINT");
        notification.setStatus("PENDING");
        notification.setIsRead(false);

        if (userId != null) {
            userRepository.findById(userId).ifPresent(u -> {
                if (notification.getCommunityName() == null || notification.getCommunityName().trim().isEmpty()) {
                    notification.setCommunityName(u.getCommunityName());
                }
                if (notification.getResidentName() == null || notification.getResidentName().trim().isEmpty() || "Resident".equalsIgnoreCase(notification.getResidentName())) {
                    notification.setResidentName(u.getFullName() != null ? u.getFullName() : u.getEmail());
                }
            });
        }
        if (notification.getCommunityName() == null || notification.getCommunityName().trim().isEmpty()) {
            User current = securityUtils.getAuthenticatedUser();
            if (current != null) {
                if (current.getCommunityName() != null && !current.getCommunityName().trim().isEmpty()) {
                    notification.setCommunityName(current.getCommunityName());
                }
                if (notification.getResidentName() == null || notification.getResidentName().trim().isEmpty() || "Resident".equalsIgnoreCase(notification.getResidentName())) {
                    notification.setResidentName(current.getFullName());
                }
            }
        }

        Notification saved = notificationRepository.save(notification);
        return mapToDto(saved);
    }

    @Override
    public NotificationDto updateStatus(Long notificationId, String status, String resolutionNotes) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification/Complaint not found with ID: " + notificationId));
        
        notification.setStatus(status);
        if (resolutionNotes != null && !resolutionNotes.trim().isEmpty()) {
            notification.setResolutionNotes(resolutionNotes);
        }
        if ("RESOLVED".equalsIgnoreCase(status) || "CLOSED".equalsIgnoreCase(status)) {
            notification.setResolvedAt(java.time.LocalDateTime.now());
            notification.setIsRead(true);
        }

        Notification saved = notificationRepository.save(notification);
        return mapToDto(saved);
    }

    @Override
    public List<NotificationDto> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<NotificationDto> getCommunityNotifications(String communityName) {
        if (communityName == null || communityName.trim().isEmpty() || "ALL".equalsIgnoreCase(communityName)) {
            return notificationRepository.findAllByOrderByCreatedAtDesc().stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        }

        final String targetComm = communityName.trim().toLowerCase();
        List<Notification> allNotifs = notificationRepository.findAllByOrderByCreatedAtDesc();

        return allNotifs.stream()
                .filter(n -> {
                    if (n.getCommunityName() != null && n.getCommunityName().trim().toLowerCase().equals(targetComm)) {
                        return true;
                    }
                    if (n.getUserId() != null) {
                        User user = userRepository.findById(n.getUserId()).orElse(null);
                        if (user != null && user.getCommunityName() != null && user.getCommunityName().trim().toLowerCase().equals(targetComm)) {
                            if (n.getCommunityName() == null || n.getCommunityName().trim().isEmpty()) {
                                n.setCommunityName(user.getCommunityName());
                                notificationRepository.save(n);
                            }
                            return true;
                        }
                    }
                    // Include unassigned complaints/broadcasts if community matches or if communityName is null/empty
                    return n.getCommunityName() == null || n.getCommunityName().trim().isEmpty();
                })
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<NotificationDto> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<NotificationDto> getUnreadUserNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Override
    public NotificationDto markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found with ID: " + notificationId));
        notification.setIsRead(true);
        notification = notificationRepository.save(notification);
        return mapToDto(notification);
    }

    @Override
    public void markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        for (Notification n : unread) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(unread);
    }

    private NotificationDto mapToDto(Notification n) {
        return new NotificationDto(
                n.getId(),
                n.getUserId(),
                n.getHouseholdId(),
                n.getTitle(),
                n.getMessage(),
                n.getType(),
                n.getIsRead(),
                n.getCommunityName(),
                n.getStatus(),
                n.getCategory(),
                n.getResidentName(),
                n.getFlatNumber(),
                n.getResolutionNotes(),
                n.getCreatedAt(),
                n.getResolvedAt()
        );
    }
}
