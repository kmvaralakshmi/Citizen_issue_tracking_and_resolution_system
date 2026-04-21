package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.Complaint;
import com.ooad.citizenissue.model.Notification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientUserIdOrderBySentAtDesc(Long recipientUserId);
    
    List<Notification> findByComplaint(Complaint complaint);
}
