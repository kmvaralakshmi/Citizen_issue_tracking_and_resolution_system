package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.Assignment;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    Optional<Assignment> findFirstByComplaintComplaintIdAndAssignmentStatusOrderByAssignedAtDesc(
            Long complaintId,
            String assignmentStatus);

    Optional<Assignment> findByAssignmentIdAndComplaintComplaintId(Long assignmentId, Long complaintId);

    List<Assignment> findByComplaintComplaintIdOrderByAssignedAtDesc(Long complaintId);
}
