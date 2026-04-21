package com.ooad.citizenissue.controller;

import com.ooad.citizenissue.dto.AddAttachmentRequest;
import com.ooad.citizenissue.dto.AssignmentResponse;
import com.ooad.citizenissue.dto.ComplaintResponse;
import com.ooad.citizenissue.dto.CompleteAssignmentRequest;
import com.ooad.citizenissue.dto.CreateAssignmentRequest;
import com.ooad.citizenissue.dto.CreateComplaintRequest;
import com.ooad.citizenissue.dto.CreateEscalationRequest;
import com.ooad.citizenissue.dto.CreateInspectionRemarkRequest;
import com.ooad.citizenissue.dto.EscalationResponse;
import com.ooad.citizenissue.dto.InspectionRemarkResponse;
import com.ooad.citizenissue.dto.ResolveEscalationRequest;
import com.ooad.citizenissue.dto.StatusHistoryResponse;
import com.ooad.citizenissue.dto.UpdateComplaintStatusRequest;
import com.ooad.citizenissue.model.ComplaintCategory;
import com.ooad.citizenissue.repository.ComplaintCategoryRepository;
import com.ooad.citizenissue.service.ComplaintService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final ComplaintCategoryRepository categoryRepository;

    public ComplaintController(ComplaintService complaintService, ComplaintCategoryRepository categoryRepository) {
        this.complaintService = complaintService;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDTO>> getCategories() {
        List<CategoryDTO> categories = categoryRepository.findAll()
                .stream()
                .map(cat -> new CategoryDTO(cat.getCategoryId(), cat.getCategoryName()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(categories);
    }

    @PostMapping
    public ResponseEntity<ComplaintResponse> createComplaint(@Valid @RequestBody CreateComplaintRequest request) {
        return ResponseEntity.ok(complaintService.createComplaint(request));
    }

    @GetMapping("/{complaintId}")
    public ResponseEntity<ComplaintResponse> getComplaint(@PathVariable Long complaintId) {
        return ResponseEntity.ok(complaintService.getComplaintById(complaintId));
    }

    @GetMapping("/list/all")
    public ResponseEntity<List<ComplaintResponse>> getAllComplaints() {
        return ResponseEntity.ok(complaintService.getAllComplaints());
    }

    @GetMapping
    public ResponseEntity<List<ComplaintResponse>> getComplaintsByCitizen(@RequestParam Long citizenId) {
        return ResponseEntity.ok(complaintService.getComplaintsByCitizen(citizenId));
    }

    @PostMapping("/{complaintId}/attachments")
    public ResponseEntity<String> addAttachment(
            @PathVariable Long complaintId,
            @Valid @RequestBody AddAttachmentRequest request) {
        return ResponseEntity.ok(complaintService.addAttachment(complaintId, request));
    }

    @PatchMapping("/{complaintId}/status")
    public ResponseEntity<ComplaintResponse> updateStatus(
            @PathVariable Long complaintId,
            @Valid @RequestBody UpdateComplaintStatusRequest request) {
        return ResponseEntity.ok(complaintService.updateComplaintStatus(complaintId, request));
    }

    @PatchMapping("/{complaintId}/supervisor")
    public ResponseEntity<ComplaintResponse> assignSupervisor(
            @PathVariable Long complaintId,
            @RequestParam Long supervisorUserId,
            @RequestParam Long assignedByUserId) {
        return ResponseEntity.ok(complaintService.assignSupervisor(complaintId, supervisorUserId, assignedByUserId));
    }

    @PatchMapping("/{complaintId}/department-head")
    public ResponseEntity<ComplaintResponse> assignDepartmentHead(
            @PathVariable Long complaintId,
            @RequestParam Long departmentHeadUserId,
            @RequestParam Long assignedByUserId) {
        return ResponseEntity.ok(complaintService.assignSupervisor(complaintId, departmentHeadUserId, assignedByUserId));
    }

    @PostMapping("/{complaintId}/assignments")
    public ResponseEntity<AssignmentResponse> assignComplaint(
            @PathVariable Long complaintId,
            @Valid @RequestBody CreateAssignmentRequest request) {
        return ResponseEntity.ok(complaintService.createAssignment(complaintId, request));
    }

    @GetMapping("/{complaintId}/assignments")
    public ResponseEntity<List<AssignmentResponse>> getAssignments(@PathVariable Long complaintId) {
        return ResponseEntity.ok(complaintService.getAssignmentsByComplaint(complaintId));
    }

    @PatchMapping("/{complaintId}/assignments/{assignmentId}/complete")
    public ResponseEntity<AssignmentResponse> completeAssignment(
            @PathVariable Long complaintId,
            @PathVariable Long assignmentId,
            @Valid @RequestBody CompleteAssignmentRequest request) {
        return ResponseEntity.ok(complaintService.completeAssignment(complaintId, assignmentId, request));
    }

    @PostMapping("/{complaintId}/escalations")
    public ResponseEntity<EscalationResponse> createEscalation(
            @PathVariable Long complaintId,
            @Valid @RequestBody CreateEscalationRequest request) {
        return ResponseEntity.ok(complaintService.createEscalation(complaintId, request));
    }

    @GetMapping("/{complaintId}/escalations")
    public ResponseEntity<List<EscalationResponse>> getEscalations(@PathVariable Long complaintId) {
        return ResponseEntity.ok(complaintService.getEscalationsByComplaint(complaintId));
    }

    @PatchMapping("/{complaintId}/escalations/{escalationId}/resolve")
    public ResponseEntity<EscalationResponse> resolveEscalation(
            @PathVariable Long complaintId,
            @PathVariable Long escalationId,
            @Valid @RequestBody ResolveEscalationRequest request) {
        return ResponseEntity.ok(complaintService.resolveEscalation(complaintId, escalationId, request));
    }

    @PostMapping("/{complaintId}/remarks")
    public ResponseEntity<InspectionRemarkResponse> createInspectionRemark(
            @PathVariable Long complaintId,
            @Valid @RequestBody CreateInspectionRemarkRequest request) {
        return ResponseEntity.ok(complaintService.createInspectionRemark(complaintId, request));
    }

    @GetMapping("/{complaintId}/remarks")
    public ResponseEntity<List<InspectionRemarkResponse>> getInspectionRemarks(@PathVariable Long complaintId) {
        return ResponseEntity.ok(complaintService.getInspectionRemarksByComplaint(complaintId));
    }

    @GetMapping("/{complaintId}/status-history")
    public ResponseEntity<List<StatusHistoryResponse>> getStatusHistory(
            @PathVariable Long complaintId,
            @RequestParam Long requesterUserId) {
        return ResponseEntity.ok(complaintService.getStatusHistoryByComplaint(complaintId, requesterUserId));
    }

    @DeleteMapping("/{complaintId}")
    public ResponseEntity<String> deleteComplaint(@PathVariable Long complaintId) {
        complaintService.deleteComplaint(complaintId);
        return ResponseEntity.ok("Complaint deleted successfully");
    }

    @PatchMapping("/{complaintId}/escalate")
    public ResponseEntity<ComplaintResponse> escalateComplaint(
            @PathVariable Long complaintId,
            @RequestParam Long citizenId) {
        return ResponseEntity.ok(complaintService.escalateComplaintByCitizen(complaintId, citizenId));
    }

    @PatchMapping("/{complaintId}/close")
    public ResponseEntity<ComplaintResponse> closeComplaint(
            @PathVariable Long complaintId,
            @RequestParam Long citizenId) {
        return ResponseEntity.ok(complaintService.closeComplaintByCitizen(complaintId, citizenId));
    }

    @PatchMapping("/{complaintId}/reopen")
    public ResponseEntity<ComplaintResponse> reopenComplaint(
            @PathVariable Long complaintId,
            @RequestParam Long citizenId,
            @RequestBody Map<String, String> body) {
        String reason = body.get("reason");
        return ResponseEntity.ok(complaintService.reopenComplaintByCitizen(complaintId, citizenId, reason));
    }
}

class CategoryDTO {
    private Long id;
    private String name;

    public CategoryDTO(Long id, String name) {
        this.id = id;
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
