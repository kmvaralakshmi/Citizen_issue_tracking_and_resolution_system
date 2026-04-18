package com.ooad.citizenissue.dto;

import java.time.LocalDateTime;

public class InspectionRemarkResponse {

    private Long remarkId;
    private Long complaintId;
    private Long remarkedByUserId;
    private String remarkedByName;
    private String remarkText;
    private Integer workPercent;
    private LocalDateTime remarkedAt;

    public Long getRemarkId() {
        return remarkId;
    }

    public void setRemarkId(Long remarkId) {
        this.remarkId = remarkId;
    }

    public Long getComplaintId() {
        return complaintId;
    }

    public void setComplaintId(Long complaintId) {
        this.complaintId = complaintId;
    }

    public Long getRemarkedByUserId() {
        return remarkedByUserId;
    }

    public void setRemarkedByUserId(Long remarkedByUserId) {
        this.remarkedByUserId = remarkedByUserId;
    }

    public String getRemarkedByName() {
        return remarkedByName;
    }

    public void setRemarkedByName(String remarkedByName) {
        this.remarkedByName = remarkedByName;
    }

    public String getRemarkText() {
        return remarkText;
    }

    public void setRemarkText(String remarkText) {
        this.remarkText = remarkText;
    }

    public Integer getWorkPercent() {
        return workPercent;
    }

    public void setWorkPercent(Integer workPercent) {
        this.workPercent = workPercent;
    }

    public LocalDateTime getRemarkedAt() {
        return remarkedAt;
    }

    public void setRemarkedAt(LocalDateTime remarkedAt) {
        this.remarkedAt = remarkedAt;
    }
}
