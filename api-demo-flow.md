# API Demo Flow - Citizen Issue Tracking & Resolution System

This file provides a ready sequence to demonstrate end-to-end workflow in project review.

## 1. Register Users

### 1.1 Register Citizen
POST /api/auth/register

Request:
{
  "fullName": "Citizen One",
  "email": "citizen1@example.com",
  "phone": "9000000001",
  "password": "Pass@123",
  "role": "CITIZEN"
}

### 1.2 Register Department Head
POST /api/auth/register

Request:
{
  "fullName": "Dept Head",
  "email": "depthead@example.com",
  "phone": "9000000002",
  "password": "Pass@123",
  "role": "DEPARTMENT_HEAD"
}

### 1.3 Register Field Officer
POST /api/auth/register

Request:
{
  "fullName": "Field Officer",
  "email": "officer@example.com",
  "phone": "9000000003",
  "password": "Pass@123",
  "role": "FIELD_OFFICER"
}

Note: Save returned userId values for next API calls.

## 2. Citizen Creates Complaint

POST /api/complaints

Request:
{
  "citizenId": 1,
  "categoryId": 1,
  "title": "Large pothole near bus stop",
  "description": "Road surface damaged and unsafe for two-wheelers",
  "addressText": "Main Road, Ward 5",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "priority": "HIGH"
}

Save complaintId from response.

## 3. Add Attachment

POST /api/complaints/{complaintId}/attachments

Request:
{
  "uploadedByUserId": 1,
  "fileUrl": "https://example.com/pothole.jpg",
  "fileType": "image/jpeg"
}

## 4. Verify Complaint (Department Head)

PATCH /api/complaints/{complaintId}/status

Request:
{
  "newStatus": "VERIFIED",
  "changedByUserId": 2,
  "remarks": "Verified by site map and photo"
}

## 5. Assign Complaint (Department Head -> Field Officer)

POST /api/complaints/{complaintId}/assignments

Request:
{
  "assignedToUserId": 3,
  "assignedByUserId": 2
}

Save assignmentId from response.

## 6. Add Work Progress Remark (Field Officer)

POST /api/complaints/{complaintId}/remarks

Request:
{
  "remarkedByUserId": 3,
  "remarkText": "Material arranged and patching started",
  "workPercent": 40
}

Expected: complaint status moves to IN_PROGRESS (if applicable).

## 7. Complete Assignment

PATCH /api/complaints/{complaintId}/assignments/{assignmentId}/complete

Request:
{
  "completedByUserId": 3,
  "remarks": "Initial assigned work completed"
}

## 8. Escalate (if delay/issue)

POST /api/complaints/{complaintId}/escalations

Request:
{
  "escalatedByUserId": 3,
  "fromLevel": "Field Officer",
  "toLevel": "Department Head",
  "reason": "Additional machinery required"
}

Save escalationId from response.

## 9. Resolve Escalation (Department Head)

PATCH /api/complaints/{complaintId}/escalations/{escalationId}/resolve

Request:
{
  "resolvedByUserId": 2,
  "remarks": "Resources approved and re-assigned"
}

## 10. Resolve and Close Complaint

### 10.1 Resolve
PATCH /api/complaints/{complaintId}/status

Request:
{
  "newStatus": "RESOLVED",
  "changedByUserId": 2,
  "remarks": "Road repaired and verified"
}

### 10.2 Close
PATCH /api/complaints/{complaintId}/status

Request:
{
  "newStatus": "CLOSED",
  "changedByUserId": 2,
  "remarks": "Citizen confirmation received"
}

## 11. Read Status Timeline

GET /api/complaints/{complaintId}/status-history?requesterUserId=1

## 12. Read Notifications

GET /api/notifications?recipientUserId=1&requesterUserId=1

Optional mark as read:
PATCH /api/notifications/{notificationId}/read?requesterUserId=1

## 13. Generate Department Performance Report

POST /api/reports

Request:
{
  "departmentId": 1,
  "generatedByUserId": 2,
  "reportStartDate": "2026-01-01",
  "reportEndDate": "2026-12-31"
}

Fetch reports:
GET /api/reports?departmentId=1&requesterUserId=2

## Viva Tips

- Highlight that every state change is tracked in status history.
- Show that assignment, escalation, and notifications are linked to complaint lifecycle.
- Show role restrictions by trying one invalid role scenario.
