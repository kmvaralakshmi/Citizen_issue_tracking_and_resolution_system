package com.ooad.citizenissue.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateEscalationRequest {

    @NotNull
    private Long escalatedByUserId;

    private String fromLevel;

    private String toLevel;

    @NotBlank
    private String reason;

    public Long getEscalatedByUserId() {
        return escalatedByUserId;
    }

    public void setEscalatedByUserId(Long escalatedByUserId) {
        this.escalatedByUserId = escalatedByUserId;
    }

    public String getFromLevel() {
        return fromLevel;
    }

    public void setFromLevel(String fromLevel) {
        this.fromLevel = fromLevel;
    }

    public String getToLevel() {
        return toLevel;
    }

    public void setToLevel(String toLevel) {
        this.toLevel = toLevel;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
