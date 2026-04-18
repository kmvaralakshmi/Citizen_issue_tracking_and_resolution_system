package com.ooad.citizenissue.repository;

import com.ooad.citizenissue.model.PerformanceReport;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PerformanceReportRepository extends JpaRepository<PerformanceReport, Long> {

    List<PerformanceReport> findByDepartmentDepartmentIdOrderByGeneratedAtDesc(Long departmentId);
}
