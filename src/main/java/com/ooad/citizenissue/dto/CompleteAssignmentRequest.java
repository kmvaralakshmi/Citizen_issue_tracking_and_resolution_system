package com.ooad.citizenissue.dto;

import jakarta.validation.constraints.NotNull;

public class CompleteAssignmentRequest {

    @NotNull
    private Long completedByUserId;

    private String remarks;

    public Long getCompletedByUserId() {
        return completedByUserId;
    }

    public void setCompletedByUserId(Long completedByUserId) {
        this.completedByUserId = completedByUserId;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
