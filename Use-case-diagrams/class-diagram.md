# Class Diagram

```mermaid
classDiagram
    class User {
        -Long userId
        -String fullName
        -String email
        -String passwordHash
        -String phone
        -Boolean active
        +Boolean login(String email, String password)
        +Void logout()
        +Void updateProfile(String fullName, String phone)
        +String getRoleName()
    }

    class Citizen {
        -String address
        +Long submitComplaint(String title, String description, Long categoryId, String location)
        +String viewComplaintStatus(Long complaintId)
        +List~Complaint~ viewComplaintHistory(Long citizenId)
    }

    class Admin {
        +Boolean verifyComplaint(Long complaintId, Boolean isValid)
        +Void assignPriority(Long complaintId, String priority)
        +Void categorizeComplaint(Long complaintId, Long categoryId)
        +Void sendNotification(Long complaintId, Long recipientUserId, String message)
    }

    class DepartmentHead {
        -String designation
        +Long assignComplaint(Long complaintId, Long assigneeUserId, String assigneeRole)
        +List~Complaint~ monitorProgress(Long departmentId)
        +Long escalateComplaint(Long complaintId, String reason)
        +Long generateReport(Long departmentId, Date startDate, Date endDate)
    }

    class FieldOfficer {
        -String officerCode
        +Void inspectIssue(Long complaintId, String remark)
        +Void updateProgress(Long complaintId, Integer workPercent, String remark)
        +Void resolveComplaint(Long complaintId, String resolutionSummary)
    }

    class Contractor {
        -String companyName
        +Void performRepair(Long complaintId, String workDetails)
        +Long submitCompletionReport(Long complaintId, String reportText)
    }

    class Complaint {
        -Long complaintId
        -String title
        -String description
        -String locationText
        -Double latitude
        -Double longitude
        -String currentStatus
        -String priority
        -Date reportedAt
        -Date verifiedAt
        -Date resolvedAt
        -Date closedAt
        +Long createComplaint(Long citizenId, Long categoryId, String title, String description, String locationText)
        +Void updateStatus(String newStatus, Long changedByUserId, String note)
        +Void closeComplaint(Long closedByUserId)
    }

    class ComplaintCategory {
        -Long categoryId
        -String categoryName
        -String description
        +Void updateCategory(String categoryName, String description)
    }

    class Department {
        -Long departmentId
        -String name
        -String contactEmail
        +Void updateDepartment(String name, String contactEmail)
    }

    class Assignment {
        -Long assignmentId
        -String assigneeRole
        -String assignmentStatus
        -Date assignedAt
        -Date completedAt
        +Long createAssignment(Long complaintId, Long assignedToUserId, Long assignedByUserId)
        +Void markCompleted(Date completedAt)
    }

    class StatusHistory {
        -Long historyId
        -String fromStatus
        -String toStatus
        -Date changedAt
        -String remarks
        +Long logStatusChange(Long complaintId, String fromStatus, String toStatus, Long changedByUserId, String remarks)
    }

    class Notification {
        -Long notificationId
        -String message
        -String channel
        -Boolean isRead
        -Date sentAt
        +Void send(Long complaintId, Long recipientUserId, String channel, String message)
        +Void markAsRead(Long notificationId)
    }

    class Attachment {
        -Long attachmentId
        -String fileName
        -String fileType
        -String filePath
        -Date uploadedAt
        +Long upload(Long complaintId, Long uploadedByUserId, String fileName, String fileType, String filePath)
    }

    class ResolutionReport {
        -Long reportId
        -String workSummary
        -String completionPhotoUrl
        -Date completedAt
        +Long submitReport(Long complaintId, Long submittedByUserId, String workSummary)
    }

    class Escalation {
        -Long escalationId
        -String fromLevel
        -String toLevel
        -String reason
        -Date escalatedAt
        +Long escalate(Long complaintId, Long escalatedByUserId, String fromLevel, String toLevel, String reason)
    }

    class PerformanceReport {
        -Long reportId
        -Date reportStartDate
        -Date reportEndDate
        -Integer totalComplaints
        -Integer resolvedCount
        -Integer escalatedCount
        -Double avgResolutionHours
        -Date generatedAt
        +Long generate(Long departmentId, Long generatedByUserId, Date reportStartDate, Date reportEndDate)
    }

    %% Inheritance
    User <|-- Citizen : inherits
    User <|-- Admin : inherits
    User <|-- DepartmentHead : inherits
    User <|-- FieldOfficer : inherits
    User <|-- Contractor : inherits

    %% Named relationships with cardinality
    Citizen "1" --> "0..*" Complaint : reports
    Complaint "0..*" --> "1" ComplaintCategory : belongs to category
    Complaint "0..*" --> "1" Department : assigned to department

    Complaint "1" *-- "0..*" StatusHistory : records status changes
    Complaint "1" *-- "0..*" Notification : sends notifications
    Complaint "1" *-- "0..*" Attachment : stores evidence
    Complaint "1" *-- "0..*" Assignment : creates assignments
    Complaint "1" *-- "0..1" ResolutionReport : produces resolution report
    Complaint "1" *-- "0..1" Escalation : raises escalation

    Assignment "0..*" --> "1" User : assigned to
    Assignment "0..*" --> "1" User : assigned by

    DepartmentHead "1" --> "0..*" Assignment : manages
    FieldOfficer "1" --> "0..*" Assignment : handles
    Contractor "1" --> "0..*" Assignment : handles

    Department "1" --> "0..*" FieldOfficer : contains officers
    Department "1" --> "1" DepartmentHead : supervised by
    DepartmentHead "1" --> "0..*" PerformanceReport : generates
    PerformanceReport "0..*" --> "1" Department : for department

    Admin ..> Complaint : verifies and prioritizes
    Admin ..> Notification : triggers notification
```

## Relationship Mapping (OD-U1-S4/S5 Style)

| Relationship Type | Relationship Name | From Class | To Class | Cardinality |
|---|---|---|---|---|
| Generalization | inherits | Citizen | User | Citizen is-a User |
| Generalization | inherits | Admin | User | Admin is-a User |
| Generalization | inherits | DepartmentHead | User | DepartmentHead is-a User |
| Generalization | inherits | FieldOfficer | User | FieldOfficer is-a User |
| Generalization | inherits | Contractor | User | Contractor is-a User |
| Association | reports | Citizen | Complaint | 1 to 0..* |
| Association | belongs to category | Complaint | ComplaintCategory | 0..* to 1 |
| Association | assigned to department | Complaint | Department | 0..* to 1 |
| Composition | records status changes | Complaint | StatusHistory | 1 to 0..* |
| Composition | sends notifications | Complaint | Notification | 1 to 0..* |
| Composition | stores evidence | Complaint | Attachment | 1 to 0..* |
| Composition | creates assignments | Complaint | Assignment | 1 to 0..* |
| Composition | produces resolution report | Complaint | ResolutionReport | 1 to 0..1 |
| Composition | raises escalation | Complaint | Escalation | 1 to 0..1 |
| Association | assigned to | Assignment | User | 0..* to 1 |
| Association | assigned by | Assignment | User | 0..* to 1 |
| Association | manages | DepartmentHead | Assignment | 1 to 0..* |
| Association | handles | FieldOfficer | Assignment | 1 to 0..* |
| Association | handles | Contractor | Assignment | 1 to 0..* |
| Association | contains officers | Department | FieldOfficer | 1 to 0..* |
| Association | supervised by | Department | DepartmentHead | 1 to 1 |
| Association | generates | DepartmentHead | PerformanceReport | 1 to 0..* |
| Association | for department | PerformanceReport | Department | 0..* to 1 |
| Dependency | verifies and prioritizes | Admin | Complaint | uses relationship |
| Dependency | triggers notification | Admin | Notification | uses relationship |