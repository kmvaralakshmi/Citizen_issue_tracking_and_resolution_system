package com.ooad.citizenissue.dto;

import jakarta.validation.constraints.NotNull;

public class CreateAssignmentRequest {

    @NotNull
    private Long assignedToUserId;

    @NotNull
    private Long assignedByUserId;

    public Long getAssignedToUserId() {
        return assignedToUserId;
    }

    public void setAssignedToUserId(Long assignedToUserId) {
        this.assignedToUserId = assignedToUserId;
    }

    public Long getAssignedByUserId() {
        return assignedByUserId;
    }

    public void setAssignedByUserId(Long assignedByUserId) {
        this.assignedByUserId = assignedByUserId;
    }
}
