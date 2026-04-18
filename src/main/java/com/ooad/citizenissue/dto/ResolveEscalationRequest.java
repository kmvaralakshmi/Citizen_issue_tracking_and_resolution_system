package com.ooad.citizenissue.dto;

import jakarta.validation.constraints.NotNull;

public class ResolveEscalationRequest {

    @NotNull
    private Long resolvedByUserId;

    private String remarks;

    public Long getResolvedByUserId() {
        return resolvedByUserId;
    }

    public void setResolvedByUserId(Long resolvedByUserId) {
        this.resolvedByUserId = resolvedByUserId;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
