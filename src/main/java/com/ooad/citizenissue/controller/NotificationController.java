package com.ooad.citizenissue.controller;

import com.ooad.citizenissue.dto.NotificationResponse;
import com.ooad.citizenissue.service.ComplaintService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final ComplaintService complaintService;

    public NotificationController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getNotifications(
            @RequestParam Long recipientUserId,
            @RequestParam Long requesterUserId) {
        return ResponseEntity.ok(complaintService.getNotificationsForUser(recipientUserId, requesterUserId));
    }

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long notificationId,
            @RequestParam Long requesterUserId) {
        return ResponseEntity.ok(complaintService.markNotificationAsRead(notificationId, requesterUserId));
    }
}
