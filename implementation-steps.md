# Implementation Steps

## Project
Citizen Issue Tracking & Resolution System

## Goal
Build a Java-based MVC web application that allows citizens to report civic issues, enables authorities to verify and assign them, supports field resolution, and provides end-to-end tracking until closure.

## Recommended Implementation Plan

### 1. Finalize Scope and Team Ownership
- Freeze 6 major use cases and 6 minor use cases.
- Ensure each team member owns 2 major and 2 minor use cases end-to-end.
- Confirm actors: Citizen, Admin, Department Head/Supervisor, Field Officer, Contractor.
- Confirm issue lifecycle: `REPORTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`, with `ESCALATED` when needed.

### 2. Define Functional Requirements
- Citizen registration, login, and profile management.
- Complaint creation with category, location, description, and image upload.
- Complaint verification and priority assignment by Admin.
- Department-level assignment by Supervisor/Department Head.
- Status updates, remarks, and completion reporting by Field Officer/Contractor.
- Citizen complaint tracking and resolution confirmation.
- Escalation flow for delayed issues.
- Notifications for important lifecycle changes.
- Dashboard and performance reports for authorities.

### 3. Define Non-Functional Requirements
- Role-based security and access control.
- Data persistence in a database.
- Clear audit trail of complaint actions.
- Responsive and usable web interface.
- Basic validation, reliability, and maintainability.

### 4. Prepare OOAD Models
- Use Case Diagram covering all actors and major flows.
- Class Diagram for core entities and relationships.
- Activity Diagrams for major workflows such as report issue, verify complaint, assign officer, resolve issue.
- State Diagram for complaint lifecycle.

### 5. Identify Core Domain Classes
- User
- Citizen
- Admin
- DepartmentHead
- FieldOfficer
- Contractor
- Complaint
- ComplaintCategory
- Department
- Assignment
- StatusHistory
- Notification
- Escalation
- Attachment
- ResolutionReport

### 6. Decide Technology Stack
- Backend: Java with Spring Boot.
- Architecture: MVC.
- Frontend: Thymeleaf, JSP, or simple HTML/CSS/JS frontend connected to Spring MVC.
- Database: MySQL or PostgreSQL.
- ORM: Spring Data JPA / Hibernate.
- Build tool: Maven or Gradle.

### 7. Design the Database
- Create tables for users, roles, complaints, departments, assignments, status history, notifications, attachments, escalation, and resolution reports.
- Define foreign keys and status enums clearly.
- Keep complaint history separate so status changes are traceable.

### 8. Plan Module Structure
- Authentication and authorization module.
- Complaint management module.
- Verification and categorization module.
- Assignment and workflow module.
- Resolution and closure module.
- Notification module.
- Reporting and dashboard module.

### 9. Apply Design Principles
- Single Responsibility Principle for services and controllers.
- Open/Closed Principle for adding new complaint categories and workflows.
- Liskov Substitution Principle for role-based user handling.
- Interface Segregation Principle for role-specific operations.
- Dependency Inversion Principle using service interfaces.

### 10. Apply Design Patterns
- Factory Pattern for creating role-specific users or notifications.
- Strategy Pattern for priority assignment, escalation, or notification channel handling.
- Observer Pattern for complaint status change notifications.
- Singleton Pattern for centralized configuration or logger utility if needed.

### 11. Implement in Layers
1. Create project skeleton and configure MVC structure.
2. Implement database entities and repositories.
3. Implement authentication and role management.
4. Implement complaint submission flow.
5. Implement verification and assignment flow.
6. Implement officer and contractor update flow.
7. Implement escalation logic.
8. Implement dashboards and reports.
9. Add validations, exception handling, and logging.

### 12. Suggested Use Case Distribution for 3 Members

#### Major Use Cases
- Varalakshmi
	- Citizen registration and login
	- Report civic complaint with image and location
- Soundarya
	- Verify complaint and assign priority
	- Assign complaint to department / field officer
- Malashree
	- Update issue progress and resolution
	- Close or escalate complaint based on progress

#### Minor Use Cases
- Varalakshmi
	- View complaint history
	- Manage citizen profile
- Soundarya
	- Categorize complaint by issue type
	- Send status notifications
- Malashree
	- Generate department performance report
	- Add inspection remarks / completion report

### 13. Testing Plan
- Test each role login and role-based access.
- Test complaint lifecycle transitions.
- Test invalid transitions and missing required data.
- Test escalation conditions.
- Test notification triggers.
- Test database persistence and update consistency.

### 14. Documentation and Submission Preparation
- Capture screenshots with white background.
- Export UML diagrams clearly.
- Document architecture pattern, design principles, and design patterns used.
- Record individual contributions.
- Keep GitHub repository public and updated.
- Prepare demo using one complete end-to-end issue scenario.

## Recommended Order of Work
1. Requirements finalization
2. UML diagrams
3. Database design
4. MVC project setup
5. Authentication and roles
6. Core complaint workflow
7. Notifications and escalation
8. Dashboards and reports
9. Testing
10. Report preparation

## Expected Deliverables
- Working Java MVC application
- Use Case Diagram
- Class Diagram
- Activity Diagrams
- State Diagram
- Report PDF
- Public GitHub repository link
- Demo screenshots

## Final Use Case Count
- Major use cases: 6
- Minor use cases: 6
- Team members: 3
- Allocation per member: 2 major + 2 minor use cases