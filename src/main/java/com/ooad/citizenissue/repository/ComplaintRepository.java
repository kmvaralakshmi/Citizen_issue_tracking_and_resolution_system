package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.Complaint;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByCitizenUserIdOrderByReportedAtDesc(Long citizenId);

    List<Complaint> findByDepartmentDepartmentIdAndReportedAtBetween(
            Long departmentId,
            LocalDateTime start,
            LocalDateTime end);

    List<Complaint> findByDepartmentDepartmentIdAndResolvedAtIsNotNullAndResolvedAtBetween(
            Long departmentId,
            LocalDateTime start,
            LocalDateTime end);
}
