-- MySQL 8+ schema for Citizen Issue Tracking & Resolution System

CREATE DATABASE IF NOT EXISTS citizen_issue_tracking;
USE citizen_issue_tracking;

CREATE TABLE roles (
    role_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE departments (
    department_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE users (
    user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_id BIGINT NOT NULL,
    department_id BIGINT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(role_id),
    CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments(department_id)
);

CREATE TABLE complaint_categories (
    category_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    default_department_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_category_department FOREIGN KEY (default_department_id) REFERENCES departments(department_id)
);

CREATE TABLE complaints (
    complaint_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    citizen_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    verified_by BIGINT NULL,
    assigned_by BIGINT NULL,
    closed_by BIGINT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    address_text VARCHAR(255),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    priority ENUM('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'MEDIUM',
    current_status ENUM('REPORTED','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED','ESCALATED') DEFAULT 'REPORTED',
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    closed_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_citizen FOREIGN KEY (citizen_id) REFERENCES users(user_id),
    CONSTRAINT fk_complaint_category FOREIGN KEY (category_id) REFERENCES complaint_categories(category_id),
    CONSTRAINT fk_complaint_department FOREIGN KEY (department_id) REFERENCES departments(department_id),
    CONSTRAINT fk_complaint_verified_by FOREIGN KEY (verified_by) REFERENCES users(user_id),
    CONSTRAINT fk_complaint_assigned_by FOREIGN KEY (assigned_by) REFERENCES users(user_id),
    CONSTRAINT fk_complaint_closed_by FOREIGN KEY (closed_by) REFERENCES users(user_id)
);

CREATE TABLE complaint_attachments (
    attachment_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    complaint_id BIGINT NOT NULL,
    file_url VARCHAR(300) NOT NULL,
    file_type VARCHAR(50),
    uploaded_by BIGINT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attachment_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE,
    CONSTRAINT fk_attachment_user FOREIGN KEY (uploaded_by) REFERENCES users(user_id)
);

CREATE TABLE assignments (
    assignment_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    complaint_id BIGINT NOT NULL,
    assigned_to_user_id BIGINT NOT NULL,
    assigned_by_user_id BIGINT NOT NULL,
    assigned_role ENUM('FIELD_OFFICER','CONTRACTOR') NOT NULL,
    assignment_status ENUM('ACTIVE','REASSIGNED','COMPLETED') DEFAULT 'ACTIVE',
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    CONSTRAINT fk_assignment_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE,
    CONSTRAINT fk_assignment_to_user FOREIGN KEY (assigned_to_user_id) REFERENCES users(user_id),
    CONSTRAINT fk_assignment_by_user FOREIGN KEY (assigned_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE status_history (
    history_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    complaint_id BIGINT NOT NULL,
    changed_by_user_id BIGINT NOT NULL,
    from_status ENUM('REPORTED','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED','ESCALATED') NULL,
    to_status ENUM('REPORTED','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED','ESCALATED') NOT NULL,
    change_note VARCHAR(255),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_status_history_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE,
    CONSTRAINT fk_status_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE inspection_remarks (
    remark_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    complaint_id BIGINT NOT NULL,
    remarked_by_user_id BIGINT NOT NULL,
    remark_text TEXT NOT NULL,
    work_percent TINYINT UNSIGNED,
    remarked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_remarks_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE,
    CONSTRAINT fk_remarks_user FOREIGN KEY (remarked_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE escalations (
    escalation_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    complaint_id BIGINT NOT NULL,
    escalated_by_user_id BIGINT NOT NULL,
    from_level VARCHAR(50),
    to_level VARCHAR(50),
    reason VARCHAR(255) NOT NULL,
    escalated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_flag BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_escalation_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE,
    CONSTRAINT fk_escalation_user FOREIGN KEY (escalated_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE notifications (
    notification_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    complaint_id BIGINT NOT NULL,
    recipient_user_id BIGINT NOT NULL,
    channel ENUM('IN_APP','EMAIL','SMS') DEFAULT 'IN_APP',
    message_body VARCHAR(255) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notification_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE,
    CONSTRAINT fk_notification_user FOREIGN KEY (recipient_user_id) REFERENCES users(user_id)
);

CREATE TABLE performance_reports (
    report_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    department_id BIGINT NOT NULL,
    generated_by_user_id BIGINT NOT NULL,
    report_start_date DATE NOT NULL,
    report_end_date DATE NOT NULL,
    total_complaints INT DEFAULT 0,
    resolved_count INT DEFAULT 0,
    escalated_count INT DEFAULT 0,
    avg_resolution_hours DECIMAL(10,2) DEFAULT 0.00,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_report_department FOREIGN KEY (department_id) REFERENCES departments(department_id),
    CONSTRAINT fk_report_user FOREIGN KEY (generated_by_user_id) REFERENCES users(user_id)
);

CREATE INDEX idx_complaints_citizen_reported ON complaints(citizen_id, reported_at);
CREATE INDEX idx_complaints_department_status ON complaints(department_id, current_status);
CREATE INDEX idx_complaints_category_priority ON complaints(category_id, priority);
CREATE INDEX idx_assignments_complaint_status ON assignments(complaint_id, assignment_status);
CREATE INDEX idx_status_history_complaint_time ON status_history(complaint_id, changed_at);
CREATE INDEX idx_notifications_recipient_read_time ON notifications(recipient_user_id, is_read, sent_at);

-- Optional seed roles
INSERT INTO roles (role_name) VALUES
('CITIZEN'),
('ADMIN'),
('DEPARTMENT_HEAD'),
('FIELD_OFFICER'),
('CONTRACTOR');
