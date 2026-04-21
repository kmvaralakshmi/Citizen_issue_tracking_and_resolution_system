package com.ooad.citizenissue.service;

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
import com.ooad.citizenissue.dto.NotificationResponse;
import com.ooad.citizenissue.dto.ResolveEscalationRequest;
import com.ooad.citizenissue.dto.StatusHistoryResponse;
import com.ooad.citizenissue.dto.UpdateComplaintStatusRequest;
import com.ooad.citizenissue.model.Assignment;
import com.ooad.citizenissue.model.Complaint;
import com.ooad.citizenissue.model.ComplaintAttachment;
import com.ooad.citizenissue.model.ComplaintCategory;
import com.ooad.citizenissue.model.Department;
import com.ooad.citizenissue.model.Escalation;
import com.ooad.citizenissue.model.InspectionRemark;
import com.ooad.citizenissue.model.Notification;
import com.ooad.citizenissue.model.StatusHistory;
import com.ooad.citizenissue.model.User;
import com.ooad.citizenissue.repository.AssignmentRepository;
import com.ooad.citizenissue.repository.ComplaintAttachmentRepository;
import com.ooad.citizenissue.repository.ComplaintCategoryRepository;
import com.ooad.citizenissue.repository.ComplaintRepository;
import com.ooad.citizenissue.repository.DepartmentRepository;
import com.ooad.citizenissue.repository.EscalationRepository;
import com.ooad.citizenissue.repository.InspectionRemarkRepository;
import com.ooad.citizenissue.repository.NotificationRepository;
import com.ooad.citizenissue.repository.StatusHistoryRepository;
import com.ooad.citizenissue.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ComplaintService {

    private static final String STATUS_REPORTED = "REPORTED";
    private static final String STATUS_VERIFIED = "VERIFIED";
    private static final String STATUS_ASSIGNED_DEPARTMENT_HEAD = "ASSIGNED_TO_DEPARTMENT_HEAD";
    private static final String STATUS_ASSIGNED_FIELD_OFFICER = "ASSIGNED_TO_FIELD_OFFICER";
    private static final String STATUS_ASSIGNED_LEGACY = "ASSIGNED";
    private static final String STATUS_REJECTED = "REJECTED";
    private static final String STATUS_ESCALATED = "ESCALATED";
    private static final String STATUS_IN_PROGRESS = "IN_PROGRESS";
    private static final String STATUS_RESOLVED = "RESOLVED";
    private static final String ASSIGNMENT_ACTIVE = "ACTIVE";
    private static final String ASSIGNMENT_REASSIGNED = "REASSIGNED";
    private static final String ASSIGNMENT_COMPLETED = "COMPLETED";
    private static final String ROLE_CITIZEN = "CITIZEN";
    private static final String ROLE_ADMIN = "ADMIN";
    private static final String ROLE_DEPARTMENT_HEAD = "DEPARTMENT_HEAD";
    private static final String ROLE_FIELD_OFFICER = "FIELD_OFFICER";
    private static final String ROLE_CONTRACTOR = "CONTRACTOR";
    private static final String CHANNEL_IN_APP = "IN_APP";

    private final ComplaintRepository complaintRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AssignmentRepository assignmentRepository;
    private final EscalationRepository escalationRepository;
    private final InspectionRemarkRepository inspectionRemarkRepository;
    private final NotificationRepository notificationRepository;
    private final ComplaintAttachmentRepository attachmentRepository;
    private final StatusHistoryRepository statusHistoryRepository;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            ComplaintCategoryRepository categoryRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            AssignmentRepository assignmentRepository,
            EscalationRepository escalationRepository,
            InspectionRemarkRepository inspectionRemarkRepository,
            NotificationRepository notificationRepository,
            ComplaintAttachmentRepository attachmentRepository,
            StatusHistoryRepository statusHistoryRepository) {
        this.complaintRepository = complaintRepository;
        this.categoryRepository = categoryRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.assignmentRepository = assignmentRepository;
        this.escalationRepository = escalationRepository;
        this.inspectionRemarkRepository = inspectionRemarkRepository;
        this.notificationRepository = notificationRepository;
        this.attachmentRepository = attachmentRepository;
        this.statusHistoryRepository = statusHistoryRepository;
    }

    @Transactional
    public ComplaintResponse createComplaint(CreateComplaintRequest request) {
        User citizen = userRepository.findById(request.getCitizenId())
                .orElseThrow(() -> new EntityNotFoundException("Citizen not found: " + request.getCitizenId()));
        validateUserHasAnyRole(citizen, ROLE_CITIZEN);

        ComplaintCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new EntityNotFoundException("Category not found: " + request.getCategoryId()));

        Department department = resolveDepartment(request.getDepartmentId(), category);

        Complaint complaint = new Complaint();
        complaint.setCitizen(citizen);
        complaint.setCategory(category);
        complaint.setDepartment(department);
        complaint.setTitle(request.getTitle());
        complaint.setDescription(request.getDescription());
        complaint.setAddressText(request.getAddressText());
        complaint.setLatitude(request.getLatitude());
        complaint.setLongitude(request.getLongitude());
        complaint.setImage(request.getImage());
        complaint.setPriority(normalizePriority(request.getPriority()));
        complaint.setCurrentStatus(STATUS_REPORTED);
        complaint.setReportedAt(LocalDateTime.now());

        complaint = complaintRepository.save(complaint);
        createStatusHistory(complaint, null, STATUS_REPORTED, citizen, "Complaint reported by citizen");
        createNotification(complaint, citizen, "Complaint submitted successfully: " + complaint.getTitle());

        return toResponse(complaint);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(Long complaintId) {
        Complaint complaint = getComplaintEntityById(complaintId);
        return toResponse(complaint);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaintsByCitizen(Long citizenId) {
        List<Complaint> complaints = complaintRepository.findByCitizenUserIdOrderByReportedAtDesc(citizenId);
        List<ComplaintResponse> responses = new ArrayList<>();
        for (Complaint complaint : complaints) {
            responses.add(toResponse(complaint));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getAllComplaints() {
        List<Complaint> complaints = complaintRepository.findAll();
        List<ComplaintResponse> responses = new ArrayList<>();
        for (Complaint complaint : complaints) {
            responses.add(toResponse(complaint));
        }
        return responses;
    }

    @Transactional
    public String addAttachment(Long complaintId, AddAttachmentRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User uploadedBy = userRepository.findById(request.getUploadedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + request.getUploadedByUserId()));
        validateUserHasAnyRole(uploadedBy, ROLE_CITIZEN, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD, ROLE_FIELD_OFFICER, ROLE_CONTRACTOR);

        ComplaintAttachment attachment = new ComplaintAttachment();
        attachment.setComplaint(complaint);
        attachment.setUploadedBy(uploadedBy);
        attachment.setFileUrl(request.getFileUrl());
        attachment.setFileType(request.getFileType());
        attachment.setUploadedAt(LocalDateTime.now());

        attachmentRepository.save(attachment);
        return "Attachment saved successfully";
    }

    @Transactional
    public void deleteComplaint(Long complaintId) {
        Complaint complaint = getComplaintEntityById(complaintId);
        
        // Delete all related records first to avoid foreign key constraint violations
        // Delete status history
        List<StatusHistory> statusHistories = statusHistoryRepository.findByComplaint(complaint);
        statusHistoryRepository.deleteAll(statusHistories);
        
        // Delete notifications
        List<Notification> notifications = notificationRepository.findByComplaint(complaint);
        notificationRepository.deleteAll(notifications);
        
        // Now delete the complaint
        complaintRepository.delete(complaint);
    }

    @Transactional
    public ComplaintResponse escalateComplaintByCitizen(Long complaintId, Long citizenId) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() -> new EntityNotFoundException("Citizen not found: " + citizenId));
        validateUserHasAnyRole(citizen, ROLE_CITIZEN);

        String oldStatus = complaint.getCurrentStatus();
        complaint.setCurrentStatus(STATUS_ESCALATED);
        complaint = complaintRepository.save(complaint);
        
        createStatusHistory(complaint, oldStatus, STATUS_ESCALATED, citizen, "Escalated by citizen");
        createNotification(complaint, citizen, "Your complaint has been escalated to higher authorities");
        
        return toResponse(complaint);
    }

    @Transactional
    public ComplaintResponse closeComplaintByCitizen(Long complaintId, Long citizenId) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() -> new EntityNotFoundException("Citizen not found: " + citizenId));
        validateUserHasAnyRole(citizen, ROLE_CITIZEN);

        if (!STATUS_RESOLVED.equals(complaint.getCurrentStatus())) {
            throw new IllegalStateException("Only resolved complaints can be closed");
        }

        complaint.setCurrentStatus("CLOSED");
        complaint.setClosedAt(LocalDateTime.now());
        complaint.setClosedBy(citizen);
        complaint = complaintRepository.save(complaint);
        
        createStatusHistory(complaint, STATUS_RESOLVED, "CLOSED", citizen, "Closed by citizen");
        createNotification(complaint, citizen, "Your complaint has been closed");
        
        return toResponse(complaint);
    }

    @Transactional
    public ComplaintResponse reopenComplaintByCitizen(Long complaintId, Long citizenId, String reason) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() -> new EntityNotFoundException("Citizen not found: " + citizenId));
        validateUserHasAnyRole(citizen, ROLE_CITIZEN);

        if (!"CLOSED".equals(complaint.getCurrentStatus())) {
            throw new IllegalStateException("Only closed complaints can be reopened");
        }

        String oldStatus = complaint.getCurrentStatus();
        complaint.setCurrentStatus(STATUS_REPORTED);
        complaint = complaintRepository.save(complaint);
        
        createStatusHistory(complaint, oldStatus, STATUS_REPORTED, citizen, "Reopened by citizen: " + reason);
        createNotification(complaint, citizen, "Your complaint has been reopened and will be reviewed again");
        
        return toResponse(complaint);
    }

    @Transactional
    public ComplaintResponse updateComplaintStatus(Long complaintId, UpdateComplaintStatusRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User changedBy = userRepository.findById(request.getChangedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + request.getChangedByUserId()));
        validateUserHasAnyRole(changedBy, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD, ROLE_FIELD_OFFICER, ROLE_CONTRACTOR);

        String oldStatus = complaint.getCurrentStatus();
        String newStatus = normalizeStatus(request.getNewStatus());

        validateStatusTransition(oldStatus, newStatus);

        complaint.setCurrentStatus(newStatus);
        LocalDateTime now = LocalDateTime.now();
        if ("VERIFIED".equals(newStatus)) {
            complaint.setVerifiedAt(now);
            complaint.setVerifiedBy(changedBy);
        }
        if ("RESOLVED".equals(newStatus)) {
            complaint.setResolvedAt(now);
            complaint.setResolvedBy(changedBy);
        }
        if ("CLOSED".equals(newStatus)) {
            complaint.setClosedAt(now);
            complaint.setClosedBy(changedBy);
        }

        complaint = complaintRepository.save(complaint);
        createStatusHistory(complaint, oldStatus, newStatus, changedBy, request.getRemarks());
        createNotification(complaint, complaint.getCitizen(), "Complaint status updated to " + newStatus);

        return toResponse(complaint);
    }

    @Transactional
    public ComplaintResponse assignSupervisor(Long complaintId, Long supervisorUserId, Long assignedByUserId) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User supervisor = userRepository.findById(supervisorUserId)
            .orElseThrow(() -> new EntityNotFoundException("Department Head not found: " + supervisorUserId));
        User assignedBy = userRepository.findById(assignedByUserId)
                .orElseThrow(() -> new EntityNotFoundException("Assigner not found: " + assignedByUserId));

        String oldStatus = complaint.getCurrentStatus();

        // Set the department head as assignee for this complaint.
        complaint.setAssignedBy(supervisor);
        
        // Stage 1: Admin assigns to Department Head.
        if (STATUS_VERIFIED.equals(oldStatus)) {
            complaint.setCurrentStatus(STATUS_ASSIGNED_DEPARTMENT_HEAD);
        }
        
        Complaint saved = complaintRepository.save(complaint);
        createStatusHistory(complaint, oldStatus, STATUS_ASSIGNED_DEPARTMENT_HEAD, assignedBy, "Assigned to department head");
        createNotification(complaint, supervisor, "Issue #" + complaintId + " assigned to you as Department Head");

        return toResponse(saved);
    }

    @Transactional
    public AssignmentResponse createAssignment(Long complaintId, CreateAssignmentRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User assignedTo = userRepository.findById(request.getAssignedToUserId())
                .orElseThrow(() -> new EntityNotFoundException("Assigned user not found: " + request.getAssignedToUserId()));
        User assignedBy = userRepository.findById(request.getAssignedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("Assigner not found: " + request.getAssignedByUserId()));
        validateUserHasAnyRole(assignedBy, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD, ROLE_FIELD_OFFICER);

        String assignedRole = assignedTo.getRole().getRoleName();
        if (!ROLE_FIELD_OFFICER.equals(assignedRole) && !ROLE_CONTRACTOR.equals(assignedRole)) {
            throw new IllegalArgumentException("Assigned user must have FIELD_OFFICER or CONTRACTOR role");
        }

        assignmentRepository.findFirstByComplaintComplaintIdAndAssignmentStatusOrderByAssignedAtDesc(
                        complaintId,
                        ASSIGNMENT_ACTIVE)
                .ifPresent(existing -> {
                    existing.setAssignmentStatus(ASSIGNMENT_REASSIGNED);
                    assignmentRepository.save(existing);
                });

        Assignment assignment = new Assignment();
        assignment.setComplaint(complaint);
        assignment.setAssignedTo(assignedTo);
        assignment.setAssignedBy(assignedBy);
        assignment.setAssignedRole(assignedRole);
        assignment.setAssignmentStatus(ASSIGNMENT_ACTIVE);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment = assignmentRepository.save(assignment);

        String targetStatus;
        String assignedByRole = assignedBy.getRole().getRoleName();
        if (ROLE_FIELD_OFFICER.equals(assignedRole)) {
            // Stage 2: Department Head/Admin assigns to Field Officer.
            if (!ROLE_DEPARTMENT_HEAD.equals(assignedByRole) && !ROLE_ADMIN.equals(assignedByRole)) {
                throw new IllegalArgumentException("Only Admin or Department Head can assign to Field Officer");
            }
            targetStatus = STATUS_ASSIGNED_FIELD_OFFICER;
        } else {
            // Stage 3: Field Officer assigns to Contractor; work enters IN_PROGRESS stage.
            if (!ROLE_FIELD_OFFICER.equals(assignedByRole)) {
                throw new IllegalArgumentException("Only Field Officer can assign to Contractor");
            }
            targetStatus = STATUS_IN_PROGRESS;
        }

        String oldStatus = complaint.getCurrentStatus();
        if (!targetStatus.equals(oldStatus)) {
            validateStatusTransition(oldStatus, targetStatus);
            complaint.setCurrentStatus(targetStatus);
            complaint.setAssignedBy(assignedBy);
            complaintRepository.save(complaint);
            createStatusHistory(
                    complaint,
                    oldStatus,
                    targetStatus,
                    assignedBy,
                    "Complaint assigned to " + assignedRole);
        }
        createNotification(complaint, assignedTo, "New complaint assigned to you: " + complaint.getTitle());
        createNotification(complaint, complaint.getCitizen(), "Your complaint has been assigned");

        return toAssignmentResponse(assignment);
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAssignmentsByComplaint(Long complaintId) {
        getComplaintEntityById(complaintId);
        List<Assignment> assignments = assignmentRepository.findByComplaintComplaintIdOrderByAssignedAtDesc(complaintId);
        List<AssignmentResponse> responses = new ArrayList<>();
        for (Assignment assignment : assignments) {
            responses.add(toAssignmentResponse(assignment));
        }
        return responses;
    }

    @Transactional
    public AssignmentResponse completeAssignment(
            Long complaintId,
            Long assignmentId,
            CompleteAssignmentRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        Assignment assignment = assignmentRepository.findByAssignmentIdAndComplaintComplaintId(assignmentId, complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Assignment not found: " + assignmentId));
        User completedBy = userRepository.findById(request.getCompletedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("Completed-by user not found: " + request.getCompletedByUserId()));

        validateUserHasAnyRole(completedBy, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD, ROLE_FIELD_OFFICER, ROLE_CONTRACTOR);
        boolean isAssignee = assignment.getAssignedTo().getUserId().equals(completedBy.getUserId());
        boolean isManager = ROLE_ADMIN.equalsIgnoreCase(completedBy.getRole().getRoleName())
                || ROLE_DEPARTMENT_HEAD.equalsIgnoreCase(completedBy.getRole().getRoleName());
        if (!isAssignee && !isManager) {
            throw new IllegalArgumentException("Only assignee or manager can complete assignment");
        }

        if (ASSIGNMENT_COMPLETED.equalsIgnoreCase(assignment.getAssignmentStatus())) {
            throw new IllegalArgumentException("Assignment is already completed");
        }

        assignment.setAssignmentStatus(ASSIGNMENT_COMPLETED);
        assignment.setCompletedAt(LocalDateTime.now());
        assignment = assignmentRepository.save(assignment);

        String oldStatus = complaint.getCurrentStatus();
        if (STATUS_ASSIGNED_FIELD_OFFICER.equals(oldStatus) || STATUS_ASSIGNED_LEGACY.equals(oldStatus)) {
            validateStatusTransition(oldStatus, STATUS_IN_PROGRESS);
            complaint.setCurrentStatus(STATUS_IN_PROGRESS);
            complaintRepository.save(complaint);
            createStatusHistory(
                    complaint,
                    oldStatus,
                    STATUS_IN_PROGRESS,
                    completedBy,
                    request.getRemarks() == null ? "Assignment completed and work moved in progress" : request.getRemarks());
        }

        createNotification(complaint, complaint.getCitizen(), "Assignment work updated for complaint: " + complaint.getTitle());
        return toAssignmentResponse(assignment);
    }

    @Transactional
    public EscalationResponse createEscalation(Long complaintId, CreateEscalationRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User escalatedBy = userRepository.findById(request.getEscalatedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("Escalated-by user not found: " + request.getEscalatedByUserId()));
        validateUserHasAnyRole(escalatedBy, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD, ROLE_FIELD_OFFICER, ROLE_CONTRACTOR);

        String oldStatus = complaint.getCurrentStatus();
        validateStatusTransition(oldStatus, STATUS_ESCALATED);

        Escalation escalation = new Escalation();
        escalation.setComplaint(complaint);
        escalation.setEscalatedBy(escalatedBy);
        escalation.setFromLevel(request.getFromLevel());
        escalation.setToLevel(request.getToLevel());
        escalation.setReason(request.getReason());
        escalation.setEscalatedAt(LocalDateTime.now());
        escalation.setResolvedFlag(false);
        escalation = escalationRepository.save(escalation);

        complaint.setCurrentStatus(STATUS_ESCALATED);
        complaintRepository.save(complaint);
        createStatusHistory(complaint, oldStatus, STATUS_ESCALATED, escalatedBy, request.getReason());
        createNotification(complaint, complaint.getCitizen(), "Your complaint has been escalated");

        return toEscalationResponse(escalation);
    }

    @Transactional(readOnly = true)
    public List<EscalationResponse> getEscalationsByComplaint(Long complaintId) {
        getComplaintEntityById(complaintId);
        List<Escalation> escalations = escalationRepository.findByComplaintComplaintIdOrderByEscalatedAtDesc(complaintId);
        List<EscalationResponse> responses = new ArrayList<>();
        for (Escalation escalation : escalations) {
            responses.add(toEscalationResponse(escalation));
        }
        return responses;
    }

    @Transactional
    public EscalationResponse resolveEscalation(
            Long complaintId,
            Long escalationId,
            ResolveEscalationRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        Escalation escalation = escalationRepository.findByEscalationIdAndComplaintComplaintId(escalationId, complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Escalation not found: " + escalationId));
        User resolvedBy = userRepository.findById(request.getResolvedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("Resolved-by user not found: " + request.getResolvedByUserId()));

        validateUserHasAnyRole(resolvedBy, ROLE_ADMIN, ROLE_DEPARTMENT_HEAD);
        if (Boolean.TRUE.equals(escalation.getResolvedFlag())) {
            throw new IllegalArgumentException("Escalation is already resolved");
        }

        escalation.setResolvedFlag(true);
        escalation = escalationRepository.save(escalation);

        String oldStatus = complaint.getCurrentStatus();
        if (STATUS_ESCALATED.equals(oldStatus)) {
            validateStatusTransition(oldStatus, STATUS_ASSIGNED_DEPARTMENT_HEAD);
            complaint.setCurrentStatus(STATUS_ASSIGNED_DEPARTMENT_HEAD);
            complaintRepository.save(complaint);
            createStatusHistory(
                    complaint,
                    oldStatus,
                STATUS_ASSIGNED_DEPARTMENT_HEAD,
                    resolvedBy,
                    request.getRemarks() == null ? "Escalation resolved and complaint reassigned" : request.getRemarks());
        }

        createNotification(complaint, complaint.getCitizen(), "Escalation resolved for complaint: " + complaint.getTitle());
        return toEscalationResponse(escalation);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotificationsForUser(Long recipientUserId, Long requesterUserId) {
        userRepository.findById(recipientUserId)
                .orElseThrow(() -> new EntityNotFoundException("Recipient user not found: " + recipientUserId));
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new EntityNotFoundException("Requester user not found: " + requesterUserId));

        if (!recipientUserId.equals(requesterUserId)) {
            validateUserHasAnyRole(requester, ROLE_ADMIN);
        }

        List<Notification> notifications = notificationRepository.findByRecipientUserIdOrderBySentAtDesc(recipientUserId);
        List<NotificationResponse> responses = new ArrayList<>();
        for (Notification notification : notifications) {
            responses.add(toNotificationResponse(notification));
        }
        return responses;
    }

    @Transactional
    public NotificationResponse markNotificationAsRead(Long notificationId, Long requesterUserId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Notification not found: " + notificationId));
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new EntityNotFoundException("Requester user not found: " + requesterUserId));

        if (!notification.getRecipient().getUserId().equals(requesterUserId)) {
            validateUserHasAnyRole(requester, ROLE_ADMIN);
        }

        notification.setIsRead(true);
        notification = notificationRepository.save(notification);
        return toNotificationResponse(notification);
    }

    private void validateUserHasAnyRole(User user, String... allowedRoles) {
        String userRole = user.getRole().getRoleName();
        for (String allowedRole : allowedRoles) {
            if (allowedRole.equalsIgnoreCase(userRole)) {
                return;
            }
        }
        throw new IllegalArgumentException("User role " + userRole + " is not allowed for this operation");
    }

    @Transactional
    public InspectionRemarkResponse createInspectionRemark(Long complaintId, CreateInspectionRemarkRequest request) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User remarkedBy = userRepository.findById(request.getRemarkedByUserId())
                .orElseThrow(() -> new EntityNotFoundException("Remarked-by user not found: " + request.getRemarkedByUserId()));
        validateUserHasAnyRole(remarkedBy, ROLE_DEPARTMENT_HEAD, ROLE_FIELD_OFFICER, ROLE_CONTRACTOR);

        InspectionRemark remark = new InspectionRemark();
        remark.setComplaint(complaint);
        remark.setRemarkedBy(remarkedBy);
        remark.setRemarkText(request.getRemarkText());
        remark.setWorkPercent(request.getWorkPercent());
        remark.setRemarkedAt(LocalDateTime.now());
        remark = inspectionRemarkRepository.save(remark);

        if (request.getWorkPercent() != null && request.getWorkPercent() > 0) {
            String oldStatus = complaint.getCurrentStatus();
                if (STATUS_ASSIGNED_FIELD_OFFICER.equals(oldStatus)
                    || STATUS_ASSIGNED_LEGACY.equals(oldStatus)
                    || STATUS_ESCALATED.equals(oldStatus)) {
                validateStatusTransition(oldStatus, STATUS_IN_PROGRESS);
                complaint.setCurrentStatus(STATUS_IN_PROGRESS);
                complaintRepository.save(complaint);
                createStatusHistory(
                        complaint,
                        oldStatus,
                        STATUS_IN_PROGRESS,
                        remarkedBy,
                        "Work started and progress updated");
            }
        }

        return toInspectionRemarkResponse(remark);
    }

    @Transactional(readOnly = true)
    public List<InspectionRemarkResponse> getInspectionRemarksByComplaint(Long complaintId) {
        getComplaintEntityById(complaintId);
        List<InspectionRemark> remarks = inspectionRemarkRepository.findByComplaintComplaintIdOrderByRemarkedAtDesc(complaintId);
        List<InspectionRemarkResponse> responses = new ArrayList<>();
        for (InspectionRemark remark : remarks) {
            responses.add(toInspectionRemarkResponse(remark));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public List<StatusHistoryResponse> getStatusHistoryByComplaint(Long complaintId, Long requesterUserId) {
        Complaint complaint = getComplaintEntityById(complaintId);
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new EntityNotFoundException("Requester user not found: " + requesterUserId));

        boolean isOwner = complaint.getCitizen().getUserId().equals(requesterUserId);
        boolean isPrivileged = ROLE_ADMIN.equalsIgnoreCase(requester.getRole().getRoleName())
                || ROLE_DEPARTMENT_HEAD.equalsIgnoreCase(requester.getRole().getRoleName())
                || ROLE_FIELD_OFFICER.equalsIgnoreCase(requester.getRole().getRoleName())
                || ROLE_CONTRACTOR.equalsIgnoreCase(requester.getRole().getRoleName());
        if (!isOwner && !isPrivileged) {
            throw new IllegalArgumentException("Requester is not allowed to view this complaint history");
        }

        List<StatusHistory> histories = statusHistoryRepository.findByComplaintComplaintIdOrderByChangedAtDesc(complaintId);
        List<StatusHistoryResponse> responses = new ArrayList<>();
        for (StatusHistory history : histories) {
            responses.add(toStatusHistoryResponse(history));
        }
        return responses;
    }

    private Department resolveDepartment(Long departmentId, ComplaintCategory category) {
        if (departmentId != null) {
            return departmentRepository.findById(departmentId)
                    .orElseThrow(() -> new EntityNotFoundException("Department not found: " + departmentId));
        }
        Department defaultDepartment = category.getDefaultDepartment();
        if (defaultDepartment == null) {
            throw new IllegalArgumentException("Department is required because the category has no default department");
        }
        return defaultDepartment;
    }

    private String normalizePriority(String priority) {
        if (priority == null || priority.isBlank()) {
            return "MEDIUM";
        }
        return priority.trim().toUpperCase(Locale.ROOT);
    }

    private String normalizeStatus(String status) {
        return status.trim().toUpperCase(Locale.ROOT);
    }

    private void validateStatusTransition(String oldStatus, String newStatus) {
        if (oldStatus == null || oldStatus.isBlank()) {
            return;
        }

        if (oldStatus.equalsIgnoreCase(newStatus)) {
            throw new IllegalArgumentException("Complaint is already in status: " + newStatus);
        }

        String current = oldStatus.toUpperCase(Locale.ROOT);
        Map<String, List<String>> allowedTransitions = new HashMap<>();
        allowedTransitions.put("REPORTED", List.of("VERIFIED", "ESCALATED", STATUS_REJECTED));
        allowedTransitions.put("VERIFIED", List.of(STATUS_ASSIGNED_DEPARTMENT_HEAD, "ESCALATED", STATUS_REJECTED));
        allowedTransitions.put(STATUS_REJECTED, List.of("VERIFIED", "ESCALATED"));
        allowedTransitions.put(STATUS_ASSIGNED_DEPARTMENT_HEAD, List.of(STATUS_ASSIGNED_FIELD_OFFICER, "ESCALATED"));
        allowedTransitions.put(STATUS_ASSIGNED_FIELD_OFFICER, List.of("IN_PROGRESS", "ESCALATED"));
        // Backward compatibility for existing rows with legacy ASSIGNED state.
        allowedTransitions.put(STATUS_ASSIGNED_LEGACY, List.of(STATUS_ASSIGNED_FIELD_OFFICER, "IN_PROGRESS", "ESCALATED"));
        allowedTransitions.put("IN_PROGRESS", List.of("RESOLVED", "ESCALATED"));
        allowedTransitions.put("RESOLVED", List.of("CLOSED", "ESCALATED"));
        allowedTransitions.put("ESCALATED", List.of(STATUS_ASSIGNED_DEPARTMENT_HEAD, STATUS_ASSIGNED_FIELD_OFFICER, "IN_PROGRESS", "RESOLVED", "CLOSED"));
        allowedTransitions.put("CLOSED", List.of());

        List<String> allowed = allowedTransitions.get(current);
        if (allowed == null || !allowed.contains(newStatus)) {
            throw new IllegalArgumentException(
                    "Invalid status transition from " + oldStatus + " to " + newStatus);
        }
    }

    private Complaint getComplaintEntityById(Long complaintId) {
        return complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found: " + complaintId));
    }

    private void createStatusHistory(
            Complaint complaint,
            String oldStatus,
            String newStatus,
            User changedBy,
            String remarks) {
        StatusHistory history = new StatusHistory();
        history.setComplaint(complaint);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedBy(changedBy);
        history.setChangedAt(LocalDateTime.now());
        history.setRemarks(remarks);
        statusHistoryRepository.save(history);
    }

    private void createNotification(Complaint complaint, User recipient, String messageBody) {
        Notification notification = new Notification();
        notification.setComplaint(complaint);
        notification.setRecipient(recipient);
        notification.setChannel(CHANNEL_IN_APP);
        notification.setMessageBody(messageBody);
        notification.setIsRead(false);
        notification.setSentAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    private ComplaintResponse toResponse(Complaint complaint) {
        ComplaintResponse response = new ComplaintResponse();
        response.setComplaintId(complaint.getComplaintId());
        response.setCitizenId(complaint.getCitizen().getUserId());
        response.setCitizenName(complaint.getCitizen().getFullName());
        response.setCategoryId(complaint.getCategory().getCategoryId());
        response.setCategoryName(complaint.getCategory().getCategoryName());
        response.setDepartmentId(complaint.getDepartment().getDepartmentId());
        response.setDepartmentName(complaint.getDepartment().getDepartmentName());
        response.setTitle(complaint.getTitle());
        response.setDescription(complaint.getDescription());
        response.setAddressText(complaint.getAddressText());
        response.setLatitude(complaint.getLatitude());
        response.setLongitude(complaint.getLongitude());
        response.setImage(complaint.getImage());
        response.setPriority(complaint.getPriority());
        response.setCurrentStatus(complaint.getCurrentStatus());
        if (complaint.getAssignedBy() != null) {
            response.setAssignedBy(complaint.getAssignedBy().getUserId());
            response.setAssignedByName(complaint.getAssignedBy().getFullName());
        }
        response.setReportedAt(complaint.getReportedAt());
        response.setVerifiedAt(complaint.getVerifiedAt());
        response.setResolvedAt(complaint.getResolvedAt());
        response.setClosedAt(complaint.getClosedAt());
        return response;
    }

    private AssignmentResponse toAssignmentResponse(Assignment assignment) {
        AssignmentResponse response = new AssignmentResponse();
        response.setAssignmentId(assignment.getAssignmentId());
        response.setComplaintId(assignment.getComplaint().getComplaintId());
        response.setAssignedToUserId(assignment.getAssignedTo().getUserId());
        response.setAssignedToName(assignment.getAssignedTo().getFullName());
        response.setAssignedRole(assignment.getAssignedRole());
        response.setAssignedByUserId(assignment.getAssignedBy().getUserId());
        response.setAssignedByName(assignment.getAssignedBy().getFullName());
        response.setAssignmentStatus(assignment.getAssignmentStatus());
        response.setAssignedAt(assignment.getAssignedAt());
        response.setCompletedAt(assignment.getCompletedAt());
        return response;
    }

    private EscalationResponse toEscalationResponse(Escalation escalation) {
        EscalationResponse response = new EscalationResponse();
        response.setEscalationId(escalation.getEscalationId());
        response.setComplaintId(escalation.getComplaint().getComplaintId());
        response.setEscalatedByUserId(escalation.getEscalatedBy().getUserId());
        response.setEscalatedByName(escalation.getEscalatedBy().getFullName());
        response.setFromLevel(escalation.getFromLevel());
        response.setToLevel(escalation.getToLevel());
        response.setReason(escalation.getReason());
        response.setEscalatedAt(escalation.getEscalatedAt());
        response.setResolvedFlag(escalation.getResolvedFlag());
        return response;
    }

    private InspectionRemarkResponse toInspectionRemarkResponse(InspectionRemark remark) {
        InspectionRemarkResponse response = new InspectionRemarkResponse();
        response.setRemarkId(remark.getRemarkId());
        response.setComplaintId(remark.getComplaint().getComplaintId());
        response.setRemarkedByUserId(remark.getRemarkedBy().getUserId());
        response.setRemarkedByName(remark.getRemarkedBy().getFullName());
        response.setRemarkText(remark.getRemarkText());
        response.setWorkPercent(remark.getWorkPercent());
        response.setRemarkedAt(remark.getRemarkedAt());
        return response;
    }

    private NotificationResponse toNotificationResponse(Notification notification) {
        NotificationResponse response = new NotificationResponse();
        response.setNotificationId(notification.getNotificationId());
        response.setComplaintId(notification.getComplaint().getComplaintId());
        response.setRecipientUserId(notification.getRecipient().getUserId());
        response.setChannel(notification.getChannel());
        response.setMessageBody(notification.getMessageBody());
        response.setIsRead(notification.getIsRead());
        response.setSentAt(notification.getSentAt());
        return response;
    }

    private StatusHistoryResponse toStatusHistoryResponse(StatusHistory history) {
        StatusHistoryResponse response = new StatusHistoryResponse();
        response.setHistoryId(history.getHistoryId());
        response.setComplaintId(history.getComplaint().getComplaintId());
        response.setOldStatus(history.getOldStatus());
        response.setNewStatus(history.getNewStatus());
        response.setChangedByUserId(history.getChangedBy().getUserId());
        response.setChangedByName(history.getChangedBy().getFullName());
        response.setChangedAt(history.getChangedAt());
        response.setRemarks(history.getRemarks());
        return response;
    }
}
