package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.Escalation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EscalationRepository extends JpaRepository<Escalation, Long> {

    List<Escalation> findByComplaintComplaintIdOrderByEscalatedAtDesc(Long complaintId);

    Optional<Escalation> findByEscalationIdAndComplaintComplaintId(Long escalationId, Long complaintId);
}
