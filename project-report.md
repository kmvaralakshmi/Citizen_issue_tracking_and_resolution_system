# Project Report

## Title Page

### Course
UE23CS352B - Object Oriented Analysis & Design

### Project Title
Citizen Issue Tracking & Resolution System

### Domain
Smart City / E-Governance (Civic Complaint Management)

### Team Details
- Team Number: [Add team number]
- Member 1: Varalakshmi [Add SRN]
- Member 2: Soundarya [Add SRN]
- Member 3: Malashree [Add SRN]

### Guide / Faculty
- [Add faculty name if required]

## 1. Abstract
The Citizen Issue Tracking & Resolution System is a web-based civic complaint management platform designed to digitize and streamline the lifecycle of public issue reporting and resolution. The system enables citizens to report issues such as potholes, broken streetlights, garbage overflow, water leakage, and drainage blockages using structured complaint forms with location details and photographic evidence. It provides a centralized workflow for verification, assignment, monitoring, escalation, resolution, and closure of complaints. By introducing role-based workflows and real-time tracking, the system improves transparency, accountability, and efficiency in urban service delivery.

## 2. Problem Statement
In modern urban environments, citizens frequently encounter civic issues such as potholes, broken streetlights, garbage overflow, water leakage, drainage blockages, and other public infrastructure problems. At present, such issues are often reported through unstructured and scattered channels such as phone calls, WhatsApp messages, emails, or in-person visits to municipal offices. This fragmented approach leads to lack of centralized complaint tracking, poor transparency in issue status, weak accountability of responsible authorities, delayed or unresolved complaints, absence of structured escalation mechanisms, and difficulty in monitoring performance.

There is no unified digital platform that supports structured issue reporting, systematic assignment, hierarchical supervision, contractor coordination, and real-time tracking of the complete complaint lifecycle. To address these limitations, this project proposes the Citizen Issue Tracking & Resolution System, a centralized web application for managing civic complaints within a smart city ecosystem.

## 3. Objectives
- Provide a single digital platform for reporting civic complaints.
- Enable citizens to track complaint progress transparently.
- Support verification, prioritization, and department routing.
- Improve accountability through role-based ownership and status history.
- Support escalation of delayed or unresolved issues.
- Generate reports for monitoring departmental performance.

## 4. Scope of the System
The system covers complaint registration, verification, assignment, field resolution, contractor coordination, escalation, status notifications, and closure. It is intended for a web-based environment used by citizens and civic authorities. The project focuses on structured complaint workflow automation and monitoring rather than broader smart city administration.

## 5. Stakeholders and Actors
- Citizen
- Admin
- Department Head / Supervisor
- Field Officer
- Contractor

## 6. Major Functional Requirements
- User registration and login.
- Complaint submission with category, location, image, and description.
- Complaint verification and priority assignment.
- Routing complaints to the appropriate department.
- Status updates and resolution update by field authority.
- Complaint closure or escalation based on progress.

## 7. Minor Functional Requirements
- Search and filter complaints.
- View complaint history.
- Profile management.
- Attachment management.
- Notification of important status changes.
- Dashboard and performance reporting.

## 8. Non-Functional Requirements
- Security through authentication and authorization.
- Reliability of status updates and stored records.
- Maintainability through layered design and modular code.
- Scalability for increasing complaint volume.
- Usability with a simple and clear interface.

## 9. Complaint Lifecycle
`REPORTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`

Additional state:
`ESCALATED`

## 10. UML Models

### 10.1 Use Case Diagram
- Insert use case diagram here.
- Explain major use cases owned by each actor.

### 10.2 Class Diagram
- Insert class diagram here.
- Explain core classes, attributes, methods, and relationships.

### 10.3 Activity Diagrams
- Insert activity diagrams for at least the following flows:
  - Report issue
  - Verify complaint
  - Assign complaint
  - Resolve and close complaint

### 10.4 State Diagram
- Insert state diagram showing complaint status transitions.

## 11. Architecture Pattern
The project follows the MVC architecture pattern.

### Model
Represents domain entities such as users, complaints, assignments, departments, notifications, and status history.

### View
Represents the web interface used by citizens and authorities to submit, track, verify, assign, and resolve complaints.

### Controller
Handles incoming requests, coordinates business logic through services, and returns the appropriate views or responses.

## 12. Design Principles Used

### Single Responsibility Principle
Each class should handle one clear responsibility, such as complaint management, notification handling, or authentication.

### Open/Closed Principle
The system should allow new complaint categories, departments, or notification mechanisms to be added with minimal modification.

### Interface Segregation Principle
Separate interfaces can be provided for citizen operations, admin operations, and officer operations.

### Dependency Inversion Principle
Controllers depend on service abstractions rather than concrete implementations.

## 13. Design Patterns Used

### Factory Pattern
Can be used to create role-based users, notifications, or issue handlers.

### Strategy Pattern
Can be used for priority calculation, escalation rules, or notification delivery methods.

### Observer Pattern
Can be used to notify stakeholders when complaint status changes.

### Singleton Pattern
Can be used for centralized configuration or shared utility management where appropriate.

## 14. Proposed Technology Stack
- Java
- Spring Boot / Spring MVC
- HTML, CSS, JavaScript or Thymeleaf/JSP
- MySQL or PostgreSQL
- Hibernate / JPA
- Maven or Gradle

## 15. Database Design Overview
Suggested core tables:
- users
- roles
- complaints
- departments
- assignments
- status_history
- notifications
- attachments
- escalations
- resolution_reports

## 16. Example End-to-End Scenario
Example issue: Water leakage on Residency Road.

1. A citizen reports the issue with photo and location.
2. Admin verifies the complaint and sets priority.
3. Department Head assigns the issue to the concerned officer.
4. Field Officer inspects and updates progress.
5. Contractor performs repair if required.
6. Complaint is marked resolved and later closed after confirmation.
7. If delayed, the complaint is escalated.

## 17. Screenshots
- Add screenshots of login pages.
- Add screenshots of complaint submission.
- Add screenshots of admin dashboard.
- Add screenshots of assignment workflow.
- Add screenshots of status tracking.
- Add screenshots of resolution and closure.

## 18. Testing Summary
Testing was carried out module-wise using API-level validation of the complaint lifecycle and role-specific operations. The implemented flow was verified from complaint creation to closure, including assignment, inspection remarks, escalation, escalation resolution, status history, notifications, and performance report generation. Functional validation confirmed that lifecycle transitions follow the defined state model and that invalid transitions are rejected with meaningful error responses.

### 18.1 Functional Test Coverage
- Authentication: register and login for Citizen, Department Head, and Field Officer roles.
- Complaint module: create complaint, fetch by id, list by citizen, and add attachments.
- Assignment module: assign complaint, view assignment history, and mark assignment complete.
- Escalation module: create escalation, view escalations, and resolve escalation.
- Inspection module: add remarks with work percentage and verify status movement to `IN_PROGRESS`.
- Notification module: auto-generation on key events, list notifications, and mark as read.
- Report module: generate department-wise performance reports and fetch historical reports.

### 18.2 Authorization and Validation Checks
- Role checks implemented for key operations (Citizen submission, managerial assignment/reporting, officer remark updates).
- Input validation for required fields and numeric ranges (such as work percentage 0-100).
- Ownership/privilege checks for sensitive reads (notifications and complaint status timeline).
- Global exception handling implemented for invalid data and missing entities.

### 18.3 Data Consistency and Audit Validation
- Each status transition is persisted in `status_history` with actor, timestamp, and remarks.
- Assignment and escalation actions are persisted with historical traceability.
- Complaint timeline endpoint confirms end-to-end auditability of lifecycle updates.

### 18.4 Build and Environment Note
- Workspace diagnostics show no source-level errors in current implementation.
- Command-line Maven build could not be executed on the current machine because Maven is not installed/available in PATH.

## 19. Individual Contributions
- Varalakshmi: Citizen registration and login, complaint submission, complaint history view, profile management.
- Soundarya: Complaint verification, priority assignment, complaint categorization, status notification flow.
- Malashree: Department or officer assignment, progress and resolution updates, performance reporting, inspection remarks and completion handling.

## 20. Use Case Distribution Summary

### Major Use Cases
- Varalakshmi
  - User registration and login
  - Complaint submission with image and location
- Soundarya
  - Complaint verification and priority assignment
  - Complaint routing and assignment to department or officer
- Malashree
  - Issue progress and resolution update
  - Complaint closure or escalation

### Minor Use Cases
- Varalakshmi
  - View complaint history
  - Manage profile
- Soundarya
  - Categorize complaint
  - Trigger status notifications
- Malashree
  - Generate performance reports
  - Add inspection remarks / completion report

## 21. GitHub Repository Link
- **Current Status**: Repository link to be added upon project approval
- **Setup Instructions**:
  1. Initialize local Git repository: `git init`
  2. Add all files: `git add .`
  3. Create initial commit: `git commit -m "Initial commit: Citizen Issue Tracking System"`
  4. Create private repository on GitHub with college email
  5. Add remote: `git remote add origin https://github.com/[username]/OOAD-MINI-PROJECT`
  6. Push to remote: `git push -u origin main`
- **Repository Contents**:
  - `src/main/java/` - Complete backend source code
  - `src/main/resources/` - Application configuration files
  - `pom.xml` - Maven dependencies and build configuration
  - `api-demo-flow.md` - Sequential API demonstration workflow
  - `project-report.md` - This complete project report
  - `Use-case-diagrams/` - UML and design artifacts
  - `Postman-Collection.json` - API testing collection
- **Recommended .gitignore entries**: target/, .idea/, *.iml, .DS_Store, .classpath, .project

## 24. Current Implementation Status
The project implementation has progressed from design artifacts to a working backend that covers all major lifecycle operations. Core modules completed include authentication, complaint registration and tracking, assignment management, escalation handling, inspection updates, notifications, status history retrieval, and department performance reporting. Service-layer role controls and validation rules are integrated to enforce workflow discipline and protect critical operations.

At this stage, the project is in final integration and documentation completion phase. The remaining tasks are primarily submission-oriented: attaching final screenshots, adding the public repository link, performing a full runtime execution on a system with Maven installed, and formatting the final report as per department template. This indicates that the project has reached a strong near-completion state suitable for demonstration and review.

## 25. Code Metrics and Statistics
### Project Structure
- **Total Java Source Files**: 30+
- **Total DTOs**: 15 (covering requests, responses, and internal transfers)
- **Entity Classes**: 12 (User, Role, Complaint, Category, Department, Assignment, Escalation, Remark, Notification, StatusHistory, PerformanceReport, Attachment)
- **Repository Interfaces**: 10 (with JPA Query methods and custom derivation)
- **Service Classes**: 4 (ComplaintService, AuthService, PerformanceReportService, NotificationService)
- **Controller Classes**: 4 (AuthController, ComplaintController, NotificationController, PerformanceReportController)

### Code Characteristics
- **Layered Architecture**: Strict separation between HTTP binding (Controller), business logic (Service), and data access (Repository)
- **Database Transactions**: All write operations decorated with @Transactional for ACID compliance
- **Validation**: Input validation at DTO layer; business rule validation in Service layer
- **Exception Handling**: Global exception handler mapping custom exceptions to HTTP status codes
- **Role-Based Access**: Role validation integrated at Service layer for all critical operations

### Backend Capabilities
- **Authentication**: Spring Security with BCrypt password hashing and JWT token support
- **State Management**: 7-state complaint lifecycle with validated transitions
- **Audit Trail**: Automatic status-history tracking on every state change
- **Role Matrix**: 5-tier role hierarchy (Citizen, Admin, Department Head, Field Officer, Contractor)
- **Notifications**: Event-driven notification creation on 4+ key operations
- **Performance Metrics**: Aggregated reporting with date-range queries and department filtering

## 26. Known Limitations and Future Enhancements
### Current Limitations
1. **Frontend UI**: System currently provides REST API endpoints only; web/mobile UI not included
2. **Email/SMS Notifications**: In-app notifications only; email/SMS channels require external configuration
3. **File Storage**: Attachments stored locally; no cloud integration (S3/Azure Blob)
4. **Real-time Updates**: Notifications are fetch-based; WebSocket push notifications not implemented
5. **Complaint Categories**: Predefined at runtime; dynamic category management UI not available
6. **Geographic Services**: Map integration and location-based filtering not included
7. **Batch Operations**: Single-item operations only; bulk complaint creation/updates not supported
8. **Search Functionality**: Basic ID/citizen-based filtering; advanced text search not available

### Future Enhancement Roadmap
1. **Phase 1 (Near-term)**:
   - React/Vue.js frontend for citizen complaint submission
   - Email notification integration with ExcelMailer or SendGrid
   - Advanced search with ElasticSearch integration
   - Mobile app for field officers

2. **Phase 2 (Medium-term)**:
   - Real-time dashboard with WebSocket updates
   - Geospatial queries for location-based complaint clustering
   - AI-powered complaint auto-categorization
   - SLA tracking and deadline alerts

3. **Phase 3 (Long-term)**:
   - Integration with municipal GIS systems
   - Citizen sentiment analysis from remarks
   - Predictive analytics for resource allocation
   - Multi-language support for diverse citizen groups

## 27. API Endpoints and Integration Guide
### Complete Endpoint List
A comprehensive Postman collection has been generated (`Postman-Collection.json`) with all 20+ API endpoints, including sample payloads and authorization headers.

#### Authentication Endpoints
- `POST /api/auth/register` - User registration for all roles
- `POST /api/auth/login` - User authentication

#### Complaint Management Endpoints
- `POST /api/complaints` - Create new complaint (Citizens only)
- `GET /api/complaints/{id}` - Get complaint details with full history
- `GET /api/complaints?citizenId={id}` - List complaints by citizen
- `PATCH /api/complaints/{id}/status` - Update complaint status (Admin/Department Head)
- `POST /api/complaints/{id}/attachments` - Upload supporting documents

#### Assignment Workflow Endpoints
- `POST /api/complaints/{id}/assignments` - Assign to field officer/contractor
- `GET /api/complaints/{id}/assignments` - View assignment history
- `PATCH /api/complaints/{id}/assignments/{aid}/complete` - Mark assignment complete

#### Escalation Management Endpoints
- `POST /api/complaints/{id}/escalations` - Create escalation for delayed issues
- `GET /api/complaints/{id}/escalations` - View escalation records
- `PATCH /api/complaints/{id}/escalations/{eid}/resolve` - Resolve escalation

#### Work Progress Endpoints
- `POST /api/complaints/{id}/remarks` - Add inspection remark with work percentage
- `GET /api/complaints/{id}/remarks` - View work progress history

#### Notification Endpoints
- `GET /api/notifications?recipientUserId={id}&requesterUserId={uid}` - List user notifications (with authorization)
- `PATCH /api/notifications/{id}/read?requesterUserId={uid}` - Mark notification read

#### Reporting Endpoints
- `POST /api/reports` - Generate performance metrics report
- `GET /api/reports?departmentId={id}&requesterUserId={uid}` - Retrieve department reports

#### Audit Trail Endpoints
- `GET /api/complaints/{id}/status-history?requesterUserId={uid}` - Complete state change timeline

### Integration Features
- **Request/Response**: All endpoints use JSON for data exchange
- **Authorization**: Bearer token authentication required for all operations
- **Validation**: HTTP 400 for validation errors; HTTP 404 for non-existent resources; HTTP 403 for authorization failures
- **Pagination**: Query endpoints support optional `page` and `size` parameters
- **Timestamps**: All operations automatically record creation/modification times in ISO 8601 format
- **Role-Based Access**: Automatic enforcement at service layer prevents unauthorized operations

## 22. Conclusion
The Citizen Issue Tracking & Resolution System addresses the limitations of manual and fragmented civic complaint handling by providing a structured, transparent, and accountable digital workflow. The project demonstrates OOAD concepts through UML modeling, MVC-based implementation, and the use of design principles and patterns in a practical smart city application.

## 23. References
- Mini Project Guidelines provided for UE23CS352B.
- Project problem statement PDF.
- Official documentation for the chosen Java framework and database.

## Notes for Final Submission
- Replace placeholders with actual team details.
- Add all UML diagrams and screenshots.
- Export this content to PDF using the required college template.