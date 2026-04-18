# API and Module Mapping (Next Step)

## Goal
Translate fixed use cases into implementable backend modules, API endpoints, validations, DB tables, and team ownership.

## Architecture Split
- Controller layer: request and response handling
- Service layer: business rules and status transition checks
- Repository layer: DB operations
- Security layer: authentication and role-based authorization

## Core Modules
1. Auth and User Module
2. Complaint Module
3. Verification and Assignment Module
4. Progress and Resolution Module
5. Notification Module
6. Reporting Module

## Use Case to API Mapping

### Major Use Case 1: User registration and login
- Role: Citizen, Admin, Department Head, Field Officer, Contractor
- Endpoints:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
- Tables: `users`, `roles`
- Validations:
  - Email unique
  - Password policy check
  - Role must exist

### Major Use Case 2: Report civic complaint with location and photo
- Role: Citizen
- Endpoints:
  - `POST /api/complaints`
  - `POST /api/complaints/{id}/attachments`
  - `GET /api/complaints/{id}`
- Tables: `complaints`, `complaint_attachments`, `status_history`, `complaint_categories`
- Validations:
  - Title and description mandatory
  - Category exists
  - Location mandatory
  - Attachment file type restriction
- Business rule:
  - Initial status must be `REPORTED`
  - Insert one status row in `status_history`

### Major Use Case 3: Verify complaint and assign priority
- Role: Admin
- Endpoints:
  - `PATCH /api/complaints/{id}/verify`
  - `PATCH /api/complaints/{id}/priority`
  - `PATCH /api/complaints/{id}/category`
- Tables: `complaints`, `status_history`
- Validations:
  - Complaint must be in `REPORTED`
  - Priority in allowed set
- Business rule:
  - Verified complaint status must become `VERIFIED`

### Major Use Case 4: Route and assign complaint to department or field officer
- Role: Department Head
- Endpoints:
  - `PATCH /api/complaints/{id}/route`
  - `POST /api/complaints/{id}/assignments`
  - `PATCH /api/assignments/{assignmentId}/reassign`
- Tables: `complaints`, `assignments`, `users`, `departments`, `status_history`
- Validations:
  - Assignee role must be `FIELD_OFFICER` or `CONTRACTOR`
  - Department must match complaint category if enforced
- Business rule:
  - Status transition `VERIFIED -> ASSIGNED`

### Major Use Case 5: Update issue progress and resolution status
- Role: Field Officer, Contractor
- Endpoints:
  - `POST /api/complaints/{id}/remarks`
  - `PATCH /api/complaints/{id}/progress`
  - `PATCH /api/complaints/{id}/resolve`
  - `POST /api/complaints/{id}/resolution-report`
- Tables: `inspection_remarks`, `complaints`, `resolution_reports`, `status_history`
- Validations:
  - Only assigned user can update progress
  - Work percent in range 0-100
- Business rule:
  - On resolve, status must be `RESOLVED`

### Major Use Case 6: Close complaint or escalate delayed complaint
- Role: Department Head, Admin
- Endpoints:
  - `PATCH /api/complaints/{id}/close`
  - `POST /api/complaints/{id}/escalate`
- Tables: `complaints`, `escalations`, `status_history`
- Validations:
  - Close only after `RESOLVED`
  - Escalation reason mandatory
- Business rule:
  - Escalation inserts row in `escalations`

## Minor Use Cases Mapping

### View complaint history
- Endpoint: `GET /api/complaints/{id}/history`
- Tables: `status_history`

### Manage user profile
- Endpoints:
  - `GET /api/users/me`
  - `PATCH /api/users/me`
- Tables: `users`

### Categorize complaint by issue type
- Endpoint: `PATCH /api/complaints/{id}/category`
- Tables: `complaints`, `complaint_categories`

### Send complaint status notifications
- Internal trigger + endpoint:
  - `POST /api/notifications/send` (admin/internal)
  - `GET /api/notifications/me`
- Tables: `notifications`

### Generate department performance reports
- Endpoints:
  - `POST /api/reports/performance`
  - `GET /api/reports/performance/{id}`
- Tables: `performance_reports`, `complaints`

### Add inspection remarks and completion report
- Endpoints:
  - `POST /api/complaints/{id}/remarks`
  - `POST /api/complaints/{id}/resolution-report`
- Tables: `inspection_remarks`, `resolution_reports`

## Status Transition Rules (Service Layer)
- Allowed transitions:
  - `REPORTED -> VERIFIED`
  - `VERIFIED -> ASSIGNED`
  - `ASSIGNED -> IN_PROGRESS`
  - `IN_PROGRESS -> RESOLVED`
  - `RESOLVED -> CLOSED`
  - `IN_PROGRESS -> ESCALATED`
  - `ESCALATED -> ASSIGNED`
  - `ESCALATED -> IN_PROGRESS`
- Any invalid transition should return a business validation error.

## Team Ownership (Implementation)

### Varalakshmi
- Auth and User Module
- Complaint creation and tracking APIs
- Complaint history and profile APIs

### Soundarya
- Verification, priority, categorization APIs
- Routing and assignment APIs
- Notification trigger integration

### Malashree
- Progress update, remarks, resolution report APIs
- Close and escalation APIs
- Performance report APIs

## Immediate Build Order
1. Set up project skeleton and security
2. Implement auth endpoints
3. Implement complaint create and list endpoints
4. Implement verify and assign endpoints
5. Implement progress, resolve, close, escalate endpoints
6. Implement notifications and reports
7. Add integration tests for one full lifecycle
