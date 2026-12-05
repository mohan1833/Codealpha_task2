package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.NotificationDto;
import com.watermanagement.backend.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping("/broadcast")
    public NotificationDto broadcastAnnouncement(@RequestBody NotificationDto dto) {
        return notificationService.broadcastAnnouncement(
                dto.getCommunityName(),
                dto.getTitle(),
                dto.getMessage(),
                dto.getType()
        );
    }

    @PostMapping("/complaint")
    public NotificationDto submitComplaint(@RequestBody NotificationDto dto) {
        return notificationService.submitComplaint(
                dto.getUserId(),
                dto.getResidentName(),
                dto.getFlatNumber(),
                dto.getCommunityName(),
                dto.getTitle(),
                dto.getMessage(),
                dto.getCategory()
        );
    }

    @PutMapping("/{id}/status")
    public NotificationDto updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        String status = body.get("status");
        String resolutionNotes = body.get("resolutionNotes");
        return notificationService.updateStatus(id, status, resolutionNotes);
    }

    @GetMapping("/community/{communityName}")
    public List<NotificationDto> getCommunityNotifications(@PathVariable String communityName) {
        return notificationService.getCommunityNotifications(communityName);
    }

    @GetMapping("/all")
    public List<NotificationDto> getAllNotifications() {
        return notificationService.getAllNotifications();
    }

    @GetMapping("/user/{userId}")
    public List<NotificationDto> getUserNotifications(@PathVariable Long userId) {
        return notificationService.getUserNotifications(userId);
    }

    @GetMapping("/user/{userId}/unread")
    public List<NotificationDto> getUnreadUserNotifications(@PathVariable Long userId) {
        return notificationService.getUnreadUserNotifications(userId);
    }

    @GetMapping("/user/{userId}/unread-count")
    public long getUnreadCount(@PathVariable Long userId) {
        return notificationService.getUnreadCount(userId);
    }

    @PutMapping("/{id}/read")
    public NotificationDto markAsRead(@PathVariable Long id) {
        return notificationService.markAsRead(id);
    }

    @PutMapping("/user/{userId}/read-all")
    public String markAllAsRead(@PathVariable Long userId) {
        notificationService.markAllAsRead(userId);
        return "All notifications marked as read";
    }
}
