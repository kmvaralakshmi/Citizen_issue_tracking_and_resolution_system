package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.ComplaintCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintCategoryRepository extends JpaRepository<ComplaintCategory, Long> {
}
