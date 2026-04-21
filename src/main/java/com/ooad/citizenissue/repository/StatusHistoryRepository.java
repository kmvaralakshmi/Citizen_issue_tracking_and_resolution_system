package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.Complaint;
import com.ooad.citizenissue.model.StatusHistory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StatusHistoryRepository extends JpaRepository<StatusHistory, Long> {

	List<StatusHistory> findByComplaintComplaintIdOrderByChangedAtDesc(Long complaintId);
	
	List<StatusHistory> findByComplaint(Complaint complaint);
}
