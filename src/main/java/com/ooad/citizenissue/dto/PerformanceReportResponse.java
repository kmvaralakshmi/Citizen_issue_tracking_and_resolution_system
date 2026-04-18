package com.ooad.citizenissue.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class PerformanceReportResponse {

    private Long reportId;
    private Long departmentId;
    private String departmentName;
    private Long generatedByUserId;
    private String generatedByName;
    private LocalDate reportStartDate;
    private LocalDate reportEndDate;
    private Integer totalComplaints;
    private Integer resolvedCount;
    private Integer escalatedCount;
    private BigDecimal avgResolutionHours;
    private LocalDateTime generatedAt;

    public Long getReportId() {
        return reportId;
    }

    public void setReportId(Long reportId) {
        this.reportId = reportId;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public Long getGeneratedByUserId() {
        return generatedByUserId;
    }

    public void setGeneratedByUserId(Long generatedByUserId) {
        this.generatedByUserId = generatedByUserId;
    }

    public String getGeneratedByName() {
        return generatedByName;
    }

    public void setGeneratedByName(String generatedByName) {
        this.generatedByName = generatedByName;
    }

    public LocalDate getReportStartDate() {
        return reportStartDate;
    }

    public void setReportStartDate(LocalDate reportStartDate) {
        this.reportStartDate = reportStartDate;
    }

    public LocalDate getReportEndDate() {
        return reportEndDate;
    }

    public void setReportEndDate(LocalDate reportEndDate) {
        this.reportEndDate = reportEndDate;
    }

    public Integer getTotalComplaints() {
        return totalComplaints;
    }

    public void setTotalComplaints(Integer totalComplaints) {
        this.totalComplaints = totalComplaints;
    }

    public Integer getResolvedCount() {
        return resolvedCount;
    }

    public void setResolvedCount(Integer resolvedCount) {
        this.resolvedCount = resolvedCount;
    }

    public Integer getEscalatedCount() {
        return escalatedCount;
    }

    public void setEscalatedCount(Integer escalatedCount) {
        this.escalatedCount = escalatedCount;
    }

    public BigDecimal getAvgResolutionHours() {
        return avgResolutionHours;
    }

    public void setAvgResolutionHours(BigDecimal avgResolutionHours) {
        this.avgResolutionHours = avgResolutionHours;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }
}
