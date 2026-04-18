package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.ComplaintAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintAttachmentRepository extends JpaRepository<ComplaintAttachment, Long> {
}
