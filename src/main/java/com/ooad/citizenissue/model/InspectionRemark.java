package com.ooad.citizenissue.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "inspection_remarks")
public class InspectionRemark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "remark_id")
    private Long remarkId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "remarked_by_user_id", nullable = false)
    private User remarkedBy;

    @Column(name = "remark_text", nullable = false)
    private String remarkText;

    @Column(name = "work_percent")
    private Integer workPercent;

    @Column(name = "remarked_at")
    private LocalDateTime remarkedAt;

    public Long getRemarkId() {
        return remarkId;
    }

    public void setRemarkId(Long remarkId) {
        this.remarkId = remarkId;
    }

    public Complaint getComplaint() {
        return complaint;
    }

    public void setComplaint(Complaint complaint) {
        this.complaint = complaint;
    }

    public User getRemarkedBy() {
        return remarkedBy;
    }

    public void setRemarkedBy(User remarkedBy) {
        this.remarkedBy = remarkedBy;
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
