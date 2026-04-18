package com.ooad.citizenissue.service;

import com.ooad.citizenissue.dto.GeneratePerformanceReportRequest;
import com.ooad.citizenissue.dto.PerformanceReportResponse;
import com.ooad.citizenissue.model.Complaint;
import com.ooad.citizenissue.model.Department;
import com.ooad.citizenissue.model.PerformanceReport;
import com.ooad.citizenissue.model.User;
import com.ooad.citizenissue.repository.ComplaintRepository;
import com.ooad.citizenissue.repository.DepartmentRepository;
import com.ooad.citizenissue.repository.PerformanceReportRepository;
import com.ooad.citizenissue.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PerformanceReportService {

    private static final String STATUS_ESCALATED = "ESCALATED";
    private static final String ROLE_ADMIN = "ADMIN";
    private static final String ROLE_DEPARTMENT_HEAD = "DEPARTMENT_HEAD";

    private final PerformanceReportRepository performanceReportRepository;
    private final ComplaintRepository complaintRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public PerformanceReportService(
            PerformanceReportRepository performanceReportRepository,
            ComplaintRepository complaintRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository) {
        this.performanceReportRepository = performanceReportRepository;
        this.complaintRepository = complaintRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public PerformanceReportResponse generateReport(GeneratePerformanceReportRequest request) {
        if (request.getReportStartDate().isAfter(request.getReportEndDate())) {
            throw new IllegalArgumentException("Report start date cannot be after end date");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new EntityNotFoundException("Department not found: " + request.getDepartmentId()));

        User generatedBy = userRepository.findById(request.getGeneratedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("Generated-by user not found: " + request.getGeneratedByUserId()));
        validateUserHasAnyRole(generatedBy, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD);

        LocalDateTime startDateTime = request.getReportStartDate().atStartOfDay();
        LocalDateTime endDateTime = request.getReportEndDate().atTime(LocalTime.MAX);

        List<Complaint> totalComplaints = complaintRepository.findByDepartmentDepartmentIdAndReportedAtBetween(
                department.getDepartmentId(),
                startDateTime,
                endDateTime);

        List<Complaint> resolvedComplaints = complaintRepository.findByDepartmentDepartmentIdAndResolvedAtIsNotNullAndResolvedAtBetween(
                department.getDepartmentId(),
                startDateTime,
                endDateTime);

        int escalatedCount = 0;
        for (Complaint complaint : totalComplaints) {
            if (STATUS_ESCALATED.equalsIgnoreCase(complaint.getCurrentStatus())) {
                escalatedCount++;
            }
        }

        BigDecimal avgResolutionHours = calculateAverageResolutionHours(resolvedComplaints);

        PerformanceReport report = new PerformanceReport();
        report.setDepartment(department);
        report.setGeneratedBy(generatedBy);
        report.setReportStartDate(request.getReportStartDate());
        report.setReportEndDate(request.getReportEndDate());
        report.setTotalComplaints(totalComplaints.size());
        report.setResolvedCount(resolvedComplaints.size());
        report.setEscalatedCount(escalatedCount);
        report.setAvgResolutionHours(avgResolutionHours);
        report.setGeneratedAt(LocalDateTime.now());

        report = performanceReportRepository.save(report);
        return toResponse(report);
    }

    @Transactional(readOnly = true)
    public List<PerformanceReportResponse> getReportsByDepartment(Long departmentId, Long requesterUserId) {
        departmentRepository.findById(departmentId)
                .orElseThrow(() -> new EntityNotFoundException("Department not found: " + departmentId));
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new EntityNotFoundException("Requester user not found: " + requesterUserId));
        validateUserHasAnyRole(requester, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD);

        List<PerformanceReport> reports = performanceReportRepository.findByDepartmentDepartmentIdOrderByGeneratedAtDesc(
                departmentId);
        List<PerformanceReportResponse> responses = new ArrayList<>();
        for (PerformanceReport report : reports) {
            responses.add(toResponse(report));
        }
        return responses;
    }

    private void validateUserHasAnyRole(User user, String... allowedRoles) {
        String userRole = user.getRole().getRoleName();
        for (String allowedRole : allowedRoles) {
            if (allowedRole.equalsIgnoreCase(userRole)) {
                return;
            }
        }
        throw new IllegalArgumentException("User role " + userRole + " is not allowed for this operation");
    }

    private BigDecimal calculateAverageResolutionHours(List<Complaint> resolvedComplaints) {
        if (resolvedComplaints.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        long totalMinutes = 0;
        int validCount = 0;
        for (Complaint complaint : resolvedComplaints) {
            if (complaint.getReportedAt() != null && complaint.getResolvedAt() != null) {
                totalMinutes += Duration.between(complaint.getReportedAt(), complaint.getResolvedAt()).toMinutes();
                validCount++;
            }
        }

        if (validCount == 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal totalHours = BigDecimal.valueOf(totalMinutes)
                .divide(BigDecimal.valueOf(60), 4, RoundingMode.HALF_UP);
        return totalHours.divide(BigDecimal.valueOf(validCount), 2, RoundingMode.HALF_UP);
    }

    private PerformanceReportResponse toResponse(PerformanceReport report) {
        PerformanceReportResponse response = new PerformanceReportResponse();
        response.setReportId(report.getReportId());
        response.setDepartmentId(report.getDepartment().getDepartmentId());
        response.setDepartmentName(report.getDepartment().getDepartmentName());
        response.setGeneratedByUserId(report.getGeneratedBy().getUserId());
        response.setGeneratedByName(report.getGeneratedBy().getFullName());
        response.setReportStartDate(report.getReportStartDate());
        response.setReportEndDate(report.getReportEndDate());
        response.setTotalComplaints(report.getTotalComplaints());
        response.setResolvedCount(report.getResolvedCount());
        response.setEscalatedCount(report.getEscalatedCount());
        response.setAvgResolutionHours(report.getAvgResolutionHours());
        response.setGeneratedAt(report.getGeneratedAt());
        return response;
    }
}
