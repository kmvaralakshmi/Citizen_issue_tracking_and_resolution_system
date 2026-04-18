# Mini Project Specification

## Course Details
- Course Code: UE23CS352B
- Course Title: Object Oriented Analysis & Design

## Project Title
Citizen Issue Tracking & Resolution System

## Domain
Smart City / E-Governance (Civic Complaint Management)

## Team Members
- Varalakshmi
- Soundarya
- Malashree

## 1. Problem Statement
In urban areas, citizens often face public issues such as potholes, garbage overflow, broken streetlights, water leakage, and drainage blockages. These complaints are usually reported through scattered and unstructured channels such as phone calls, WhatsApp messages, emails, or direct visits to municipal offices. Because of this, complaints are difficult to track, status updates are unclear, accountability is weak, and many issues remain delayed or unresolved.

The existing process lacks a centralized digital system that can support structured complaint registration, verification, assignment to the proper department, status tracking, escalation of delayed issues, and monitoring of responsible authorities. To solve this problem, the proposed system will provide a unified web-based platform where citizens can report civic problems and authorities can manage the complaint lifecycle in a transparent and accountable way.

## 2. Proposed Solution
The Citizen Issue Tracking & Resolution System is a web-based application that digitizes the complete workflow of civic complaint handling. It allows citizens to submit complaints with category, description, location, and photo evidence. The system allows administrators and department authorities to verify complaints, assign priority, route them to the correct department, update progress, escalate delayed issues, and close complaints after resolution.

The system aims to improve transparency, efficiency, accountability, and service quality in civic issue management.

## 3. Objectives
- Provide a centralized platform for reporting civic issues.
- Reduce manual effort in complaint handling.
- Enable transparent complaint status tracking.
- Ensure proper assignment and monitoring of complaints.
- Support escalation when complaints are delayed.
- Maintain historical data for reporting and analysis.

## 4. Actors in the System
- Citizen
- Admin
- Department Head / Supervisor
- Field Officer
- Contractor

## 5. Major Use Cases
The project will implement 6 major use cases.

1. User registration and login
2. Report civic complaint with location and photo
3. Verify complaint and assign priority
4. Route and assign complaint to department or field officer
5. Update issue progress and resolution status
6. Close complaint or escalate delayed complaint

## 6. Minor Use Cases
The project will implement 6 minor use cases.

1. View complaint history
2. Manage user profile
3. Categorize complaint by issue type
4. Send complaint status notifications
5. Generate department performance reports
6. Add inspection remarks and completion report

## 7. Functional Requirements

### Citizen Module
- The system shall allow a citizen to register and log in.
- The system shall allow a citizen to submit a complaint with title, description, category, location, and image.
- The system shall allow a citizen to view the current status of submitted complaints.
- The system shall allow a citizen to view complaint history.
- The system shall allow a citizen to update basic profile information.

### Admin Module
- The system shall allow the admin to view newly reported complaints.
- The system shall allow the admin to verify whether a complaint is valid.
- The system shall allow the admin to assign priority to a complaint.
- The system shall allow the admin to categorize the complaint based on issue type.
- The system shall allow the admin to notify the concerned department.

### Department Head / Supervisor Module
- The system shall allow the department head to view complaints assigned to the department.
- The system shall allow the department head to assign complaints to a field officer or contractor.
- The system shall allow the department head to monitor complaint progress.
- The system shall allow the department head to escalate delayed complaints.
- The system shall allow the department head to generate department performance reports.

### Field Officer / Contractor Module
- The system shall allow the field officer or contractor to view assigned complaints.
- The system shall allow the field officer or contractor to add inspection remarks.
- The system shall allow the field officer or contractor to update complaint progress.
- The system shall allow the field officer or contractor to upload completion details.
- The system shall allow the field officer or contractor to mark work as resolved.

## 8. Non-Functional Requirements
- The system should support role-based access control.
- The system should provide a simple and user-friendly interface.
- The system should store complaint records persistently in a database.
- The system should maintain complaint status history for tracking and accountability.
- The system should be modular and maintainable using object-oriented design.
- The system should be implemented as a web application using Java and MVC architecture.

## 9. Complaint Lifecycle
`REPORTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`

Additional state:
`ESCALATED`

## 10. Preliminary Module List
- Authentication Module
- Complaint Management Module
- Verification and Categorization Module
- Assignment Module
- Resolution and Escalation Module
- Notification Module
- Reporting Module

## 11. Team-wise Use Case Allocation

### Varalakshmi
Major use cases:
- User registration and login
- Report civic complaint with location and photo

Minor use cases:
- View complaint history
- Manage user profile

### Soundarya
Major use cases:
- Verify complaint and assign priority
- Route and assign complaint to department or field officer

Minor use cases:
- Categorize complaint by issue type
- Send complaint status notifications

### Malashree
Major use cases:
- Update issue progress and resolution status
- Close complaint or escalate delayed complaint

Minor use cases:
- Generate department performance reports
- Add inspection remarks and completion report

## 12. Expected Output of the Project
- A working Java-based MVC web application
- Role-based complaint handling system
- Complaint status tracking and escalation support
- Basic reporting for departmental monitoring
- UML diagrams and documentation in later phases

## 13. Conclusion
This mini project addresses a practical smart city problem by replacing fragmented complaint handling with a structured digital workflow. The system provides clear ownership, status tracking, escalation support, and accountability, making it suitable for OOAD analysis, design, and implementation.

## Make this specification shorter and more formal for direct PDF submission.
Add SRNs and team number.
Convert this into a cleaner college-style format with title page content