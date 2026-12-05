package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.NotificationDto;

import java.util.List;

public interface NotificationService {

    NotificationDto createNotification(Long userId, Long householdId, String title, String message, String type);

    NotificationDto broadcastAnnouncement(String communityName, String title, String message, String type);

    NotificationDto submitComplaint(Long userId, String residentName, String flatNumber, String communityName, String title, String message, String category);

    NotificationDto updateStatus(Long notificationId, String status, String resolutionNotes);

    List<NotificationDto> getUserNotifications(Long userId);

    List<NotificationDto> getCommunityNotifications(String communityName);

    List<NotificationDto> getAllNotifications();

    List<NotificationDto> getUnreadUserNotifications(Long userId);

    long getUnreadCount(Long userId);

    NotificationDto markAsRead(Long notificationId);

    void markAllAsRead(Long userId);
}
