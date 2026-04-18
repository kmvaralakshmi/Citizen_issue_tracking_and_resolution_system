package com.ooad.citizenissue.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class GeneratePerformanceReportRequest {

    @NotNull
    private Long departmentId;

    @NotNull
    private Long generatedByUserId;

    @NotNull
    private LocalDate reportStartDate;

    @NotNull
    private LocalDate reportEndDate;

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public Long getGeneratedByUserId() {
        return generatedByUserId;
    }

    public void setGeneratedByUserId(Long generatedByUserId) {
        this.generatedByUserId = generatedByUserId;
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
}
