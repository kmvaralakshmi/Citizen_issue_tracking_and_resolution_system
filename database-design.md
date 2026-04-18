# Database Design

## DB Choice
- RDBMS: MySQL 8+
- Naming style: snake_case
- Primary keys: BIGINT auto-increment
- Timestamps: `created_at`, `updated_at`

## Core Design Goals
- Support the full complaint lifecycle: `REPORTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`, plus `ESCALATED`.
- Track every status change for transparency and accountability.
- Support role-based users and department-level routing.
- Keep assignment and escalation auditable.

## Entity List
1. `roles`
2. `users`
3. `departments`
4. `complaint_categories`
5. `complaints`
6. `complaint_attachments`
7. `assignments`
8. `status_history`
9. `inspection_remarks`
10. `escalations`
11. `notifications`
12. `performance_reports`

## Main Relationships
- One `role` has many `users`.
- One `department` has many `users` and many `complaints`.
- One `complaint_category` has many `complaints`.
- One `citizen(user)` has many `complaints`.
- One `complaint` has many `attachments`, `assignments`, `status_history`, `inspection_remarks`, `notifications`.
- One `complaint` can have many `escalations`.
- One `department_head(user)` can create many `performance_reports`.

## Table Design Summary

### 1. roles
- `role_id` PK
- `role_name` UNIQUE (`CITIZEN`, `ADMIN`, `DEPARTMENT_HEAD`, `FIELD_OFFICER`, `CONTRACTOR`)

### 2. users
- `user_id` PK
- `role_id` FK -> `roles.role_id`
- `department_id` FK -> `departments.department_id` (nullable for citizens/admin)
- `full_name`, `email` UNIQUE, `phone`, `password_hash`, `is_active`

### 3. departments
- `department_id` PK
- `department_name` UNIQUE
- `description`

### 4. complaint_categories
- `category_id` PK
- `category_name` UNIQUE
- `default_department_id` FK -> `departments.department_id`

### 5. complaints
- `complaint_id` PK
- `citizen_id` FK -> `users.user_id`
- `category_id` FK -> `complaint_categories.category_id`
- `department_id` FK -> `departments.department_id`
- `verified_by`, `assigned_by`, `closed_by` FK -> `users.user_id` (nullable)
- `title`, `description`, `address_text`, `latitude`, `longitude`
- `priority` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
- `current_status` (`REPORTED`, `VERIFIED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `ESCALATED`)
- `reported_at`, `verified_at`, `resolved_at`, `closed_at`

### 6. complaint_attachments
- `attachment_id` PK
- `complaint_id` FK -> `complaints.complaint_id`
- `file_url`, `file_type`, `uploaded_by` FK -> `users.user_id`

### 7. assignments
- `assignment_id` PK
- `complaint_id` FK -> `complaints.complaint_id`
- `assigned_to_user_id` FK -> `users.user_id`
- `assigned_by_user_id` FK -> `users.user_id`
- `assigned_role` (`FIELD_OFFICER`, `CONTRACTOR`)
- `assignment_status` (`ACTIVE`, `REASSIGNED`, `COMPLETED`)
- `assigned_at`, `completed_at`

### 8. status_history
- `history_id` PK
- `complaint_id` FK -> `complaints.complaint_id`
- `changed_by_user_id` FK -> `users.user_id`
- `from_status`, `to_status`, `change_note`, `changed_at`

### 9. inspection_remarks
- `remark_id` PK
- `complaint_id` FK -> `complaints.complaint_id`
- `remarked_by_user_id` FK -> `users.user_id`
- `remark_text`, `work_percent`, `remarked_at`

### 10. escalations
- `escalation_id` PK
- `complaint_id` FK -> `complaints.complaint_id`
- `escalated_by_user_id` FK -> `users.user_id`
- `from_level`, `to_level`, `reason`, `escalated_at`, `resolved_flag`

### 11. notifications
- `notification_id` PK
- `complaint_id` FK -> `complaints.complaint_id`
- `recipient_user_id` FK -> `users.user_id`
- `channel` (`IN_APP`, `EMAIL`, `SMS`)
- `message_body`, `is_read`, `sent_at`

### 12. performance_reports
- `report_id` PK
- `department_id` FK -> `departments.department_id`
- `generated_by_user_id` FK -> `users.user_id`
- `report_start_date`, `report_end_date`
- `total_complaints`, `resolved_count`, `escalated_count`, `avg_resolution_hours`
- `generated_at`

## Recommended Indexes
- `users(email)` unique
- `complaints(citizen_id, reported_at)`
- `complaints(department_id, current_status)`
- `complaints(category_id, priority)`
- `assignments(complaint_id, assignment_status)`
- `status_history(complaint_id, changed_at)`
- `notifications(recipient_user_id, is_read, sent_at)`

## Lifecycle Integrity Rules
- Every update to `complaints.current_status` should also insert one row into `status_history`.
- `CLOSED` only after `RESOLVED` (unless special admin override).
- `ESCALATED` must include row in `escalations` table.

## ER View (Quick)
```mermaid
erDiagram
    roles ||--o{ users : has
    departments ||--o{ users : contains
    departments ||--o{ complaint_categories : defaults
    departments ||--o{ complaints : handles
    complaint_categories ||--o{ complaints : classifies
    users ||--o{ complaints : reports
    complaints ||--o{ complaint_attachments : has
    complaints ||--o{ assignments : has
    complaints ||--o{ status_history : logs
    complaints ||--o{ inspection_remarks : has
    complaints ||--o{ escalations : escalates
    complaints ||--o{ notifications : triggers
    departments ||--o{ performance_reports : summarizes
    users ||--o{ performance_reports : generates
```
