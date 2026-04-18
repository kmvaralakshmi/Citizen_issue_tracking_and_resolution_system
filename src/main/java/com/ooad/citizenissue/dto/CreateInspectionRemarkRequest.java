package com.ooad.citizenissue.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateInspectionRemarkRequest {

    @NotNull
    private Long remarkedByUserId;

    @NotBlank
    private String remarkText;

    @Min(0)
    @Max(100)
    private Integer workPercent;

    public Long getRemarkedByUserId() {
        return remarkedByUserId;
    }

    public void setRemarkedByUserId(Long remarkedByUserId) {
        this.remarkedByUserId = remarkedByUserId;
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
}
