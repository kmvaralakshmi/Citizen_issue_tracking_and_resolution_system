package com.ooad.citizenissue.dto;

import java.time.LocalDateTime;

public class EscalationResponse {

    private Long escalationId;
    private Long complaintId;
    private Long escalatedByUserId;
    private String escalatedByName;
    private String fromLevel;
    private String toLevel;
    private String reason;
    private LocalDateTime escalatedAt;
    private Boolean resolvedFlag;

    public Long getEscalationId() {
        return escalationId;
    }

    public void setEscalationId(Long escalationId) {
        this.escalationId = escalationId;
    }

    public Long getComplaintId() {
        return complaintId;
    }

    public void setComplaintId(Long complaintId) {
        this.complaintId = complaintId;
    }

    public Long getEscalatedByUserId() {
        return escalatedByUserId;
    }

    public void setEscalatedByUserId(Long escalatedByUserId) {
        this.escalatedByUserId = escalatedByUserId;
    }

    public String getEscalatedByName() {
        return escalatedByName;
    }

    public void setEscalatedByName(String escalatedByName) {
        this.escalatedByName = escalatedByName;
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

    public LocalDateTime getEscalatedAt() {
        return escalatedAt;
    }

    public void setEscalatedAt(LocalDateTime escalatedAt) {
        this.escalatedAt = escalatedAt;
    }

    public Boolean getResolvedFlag() {
        return resolvedFlag;
    }

    public void setResolvedFlag(Boolean resolvedFlag) {
        this.resolvedFlag = resolvedFlag;
    }
}
