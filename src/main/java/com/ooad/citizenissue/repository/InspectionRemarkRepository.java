package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.InspectionRemark;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InspectionRemarkRepository extends JpaRepository<InspectionRemark, Long> {

    List<InspectionRemark> findByComplaintComplaintIdOrderByRemarkedAtDesc(Long complaintId);
}
