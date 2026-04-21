# Citizen Issue Tracking & Resolution System (CITS)

A comprehensive full-stack web application designed to manage citizen complaints and coordinate multi-role workflow for infrastructure issue resolution.

## Overview

CITS is an Object-Oriented Analysis & Design (OOAD) project that enables citizens to report infrastructure issues (potholes, street lights, water supply, etc.) with photo evidence and GPS location. The system routes issues through a multi-stage approval and resolution workflow involving Department Heads, Field Officers, and Contractors before final closure and citizen feedback.

## Features

### Multi-Role Access Control
- **Citizen**: Report issues with images and GPS location
- **Admin**: System administration and oversight
- **Department Head**: Verify and assign issues to field officers
- **Field Officer**: Inspect issues and assign to contractors
- **Contractor**: Execute work and upload completion evidence

### Issue Workflow
```
Report → Verify → Assign to Dept Head → Assign to Field Officer → 
Assign to Contractor → In Progress → Resolved → Closed
```

- Real-time status tracking with complete audit trail
- Escalation capability at any stage
- Status change notifications to relevant stakeholders

### Image & Location Tracking
- GPS coordinates capture for each issue
- Before/After photo uploads with work details
- Base64 image encoding in MySQL LONGTEXT columns
- Photo preview with thumbnail galleries
- Up to 52MB file uploads supported

### Assignment Management
- Department Head assigns to Field Officers
- Field Officers assign to Contractors
- Assignment status tracking (ACTIVE, REASSIGNED, COMPLETED)
- Completion tracking with contractor remarks
- Timestamp tracking for all assignments

### Notifications & Audit Trail
- Status change notifications to citizens
- Complete status history with timestamp and user tracking
- Audit trail showing who verified, assigned, resolved, and closed each issue
- Filtered notifications by user role

## Technology Stack

### Backend
- **Framework**: Spring Boot 3.3.2
- **Language**: Java 25.0.2
- **ORM**: Hibernate 6.5.2
- **Build Tool**: Maven 3.9.6
- **Web Server**: Apache Tomcat 10.1.26 (embedded)

### Frontend
- **Markup**: HTML5
- **Styling**: Bootstrap CSS
- **Scripting**: Vanilla JavaScript (no frameworks)
- **Communication**: Fetch API (REST)

### Database
- **DBMS**: MySQL 8+
- **Storage**: Images stored as Base64 in LONGTEXT columns
- **Transactions**: Full ACID compliance with JPA

## System Architecture

### Entity Relationship Model
```
users (role, department)
├── complaints (reported by citizen, verified/assigned/resolved by users)
│   ├── assignments (assigned to field officers or contractors)
│   ├── complaint_attachments (issue photos and completion images)
│   └── status_history (audit trail of all status changes)
├── notifications (delivery tracking)
└── departments
```

### API Endpoints

**Complaints**
- `GET /api/complaints` - List all complaints (with filters by status/role)
- `GET /api/complaints/{complaintId}` - Get complaint details
- `POST /api/complaints` - Create new complaint
- `PATCH /api/complaints/{complaintId}/status` - Update complaint status
- `POST /api/complaints/{complaintId}/attachments` - Upload images

**Assignments**
- `GET /api/complaints/{complaintId}/assignments` - List assignments
- `POST /api/complaints/{complaintId}/assignments` - Create assignment
- `PATCH /api/complaints/{complaintId}/assignments/{assignmentId}/complete` - Mark assignment done

**Users & Authentication**
- `GET /api/users` - List users by role/department
- `POST /api/login` - User authentication

## Installation & Setup

### Prerequisites
- Java 25.0.2
- Maven 3.9.6
- MySQL 8+
- Node.js (optional, for frontend development)

### Database Setup

1. Create database:
```sql
CREATE DATABASE citizen_issue_tracking;
USE citizen_issue_tracking;
```

2. Run schema initialization (in `database-schema.sql`):
```bash
mysql -u root -p citizen_issue_tracking < database-schema.sql
```

### Application Setup

1. Clone the repository:
```bash
git clone https://github.com/kmvaralakshmi/Citizen_issue_tracking_and_resolution_system.git
cd OOAD-MINI-PROJECT
```

2. Configure database connection in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/citizen_issue_tracking
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

3. Build the project:
```bash
mvn clean package -DskipTests
```

4. Run the application:
```bash
java -jar target/citizen-issue-tracking-0.0.1-SNAPSHOT.jar
```

5. Access the application:
- **URL**: `http://localhost:8080`
- **Default Port**: 8080

## User Roles & Credentials

| Role | Access Level | Responsibilities |
|------|--------------|------------------|
| Citizen | Basic | Report issues, view status, provide feedback |
| Admin | Full | System administration, user management |
| Department Head | Moderate | Verify issues, assign to field officers |
| Field Officer | Moderate | Inspect issues, assign to contractors |
| Contractor | Basic | Execute work, upload completion photos |

## Key Implementation Details

### Status Transition Rules
- REPORTED → VERIFIED, ESCALATED, REJECTED
- VERIFIED → ASSIGNED_TO_DEPARTMENT_HEAD, ESCALATED, REJECTED
- ASSIGNED_TO_DEPARTMENT_HEAD → ASSIGNED_TO_FIELD_OFFICER, ESCALATED
- ASSIGNED_TO_FIELD_OFFICER → IN_PROGRESS, ESCALATED
- IN_PROGRESS → RESOLVED, ESCALATED
- RESOLVED → CLOSED, ESCALATED
- ESCALATED → Back to any previous stage for re-evaluation

### Image Storage
- Images encoded as Base64 strings
- Stored in MySQL LONGTEXT columns (max 4GB)
- Maximum file size: 52MB per request
- Supported formats: JPG, PNG, GIF, WebP

### Database Schema Highlights
- `complaints` table with VARCHAR(50) status for flexibility
- `resolved_by` field tracks who resolved each issue
- `assignment_status` tracks workflow completion
- `status_history` maintains complete audit trail
- Foreign key constraints ensure referential integrity

## Recent Enhancements

- ✅ Fixed database ENUM mismatch (changed to VARCHAR for flexibility)
- ✅ Added `resolved_by` field to track issue resolution ownership
- ✅ Implemented contractor completion workflow with image uploads
- ✅ Support for large base64-encoded images in LONGTEXT columns
- ✅ Fixed status update endpoint 500 errors
- ✅ Frontend cache-busting with version tokens
- ✅ Contractor completion form visibility for COMPLETED assignments

## Project Structure

```
OOAD-MINI-PROJECT/
├── src/
│   ├── main/
│   │   ├── java/com/ooad/citizenissue/
│   │   │   ├── controller/      # REST controllers
│   │   │   ├── service/         # Business logic
│   │   │   ├── model/           # JPA entities
│   │   │   ├── repository/      # Data access layer
│   │   │   └── dto/             # Request/response objects
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── index.html   # Main page
│   │       │   └── app.js       # Frontend logic
│   │       ├── application.properties
│   │       └── data.sql         # Initial data
│   └── test/                    # Unit tests
├── target/                      # Build output
├── database-schema.sql          # Database initialization
├── pom.xml                      # Maven configuration
├── .gitignore                   # Git ignore rules
└── README.md                    # This file
```

## Development Workflow

### Building the Project
```bash
mvn clean package -DskipTests
```

### Running Tests
```bash
mvn test
```

### Running the Application
```bash
java -jar target/citizen-issue-tracking-0.0.1-SNAPSHOT.jar
```

### Frontend Development
- Edit `src/main/resources/static/app.js` for JavaScript logic
- Edit `src/main/resources/static/index.html` for HTML structure
- Update version token in index.html script tag to bust cache:
  ```html
  <script src="app.js?v=YYYYMMDD-NN"></script>
  ```

### Database Modifications
- Update schema in `database-schema.sql`
- Hibernate will auto-migrate on startup (with `spring.jpa.hibernate.ddl-auto=update`)

## API Examples

### Create a Complaint
```bash
curl -X POST http://localhost:8080/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Pothole on Main Street",
    "description": "Large pothole causing traffic hazard",
    "category": "Infrastructure",
    "latitude": 28.6139,
    "longitude": 77.2090
  }'
```

### Update Complaint Status
```bash
curl -X PATCH http://localhost:8080/api/complaints/7/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "newStatus": "RESOLVED",
    "changedByUserId": 5,
    "remarks": "Work completed successfully"
  }'
```

### Upload Completion Image
```bash
curl -X POST http://localhost:8080/api/complaints/7/attachments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "fileUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "fileType": "image/jpeg"
  }'
```

## Known Issues & Solutions

| Issue | Solution |
|-------|----------|
| ENUM mismatch on status update | Changed to VARCHAR(50) for flexibility |
| Large image upload errors | Increased Tomcat buffer size to 52MB |
| Frontend cache stale | Use version tokens in script src |
| Contractor form not visible | Allowed COMPLETED status in assignment check |

## Future Enhancements

- [ ] Mobile app for contractors (React Native/Flutter)
- [ ] Real-time notifications (WebSocket)
- [ ] Advanced reporting and analytics dashboard
- [ ] Contractor rating system based on completion quality
- [ ] Automated photo quality validation
- [ ] Integration with external maps API for better visualization
- [ ] Email notifications for status updates
- [ ] SMS alerts for urgent escalations
- [ ] Document upload (PDF reports, invoices)
- [ ] Payment tracking for contractor work

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is part of OOAD Mini Project coursework. Use with attribution.

## Contact

**Project Lead**: Varalakshmi K M  
**Repository**: https://github.com/kmvaralakshmi/Citizen_issue_tracking_and_resolution_system.git  
**Institution**: OOAD Course

## Troubleshooting

### MySQL Connection Error
```
Error: No suitable driver found for jdbc:mysql://localhost:3306/citizen_issue_tracking
```
**Solution**: Ensure MySQL is running and credentials in `application.properties` are correct.

### Port 8080 Already in Use
```
java.net.BindException: Address already in use
```
**Solution**: 
```bash
# Find process using port 8080
netstat -ano | findstr :8080
# Kill the process
taskkill /PID <PID> /F
```

### Hibernate Migration Errors
```
Caused by: java.sql.SQLException: Incorrect column definition
```
**Solution**: Check `database-schema.sql` syntax and ensure table exists before migration.

## Testing the Workflow

1. **Create Issue**: Log in as Citizen, report an issue with photo and location
2. **Verify**: Log in as Admin, verify the issue
3. **Assign to Dept Head**: Department Head receives and assigns to Field Officer
4. **Assign to Officer**: Field Officer receives and assigns to Contractor
5. **Complete Work**: Contractor uploads completion photo and details
6. **Resolve**: Status changes to RESOLVED
7. **Feedback**: Citizen provides feedback and issue is CLOSED

## Performance Optimization Tips

- Use database indexes on frequently queried columns
- Enable caching for status lookups
- Implement pagination for large result sets
- Use lazy loading for related entities
- Compress images before storage
- Archive old closed issues to separate table

---

**Last Updated**: April 21, 2026  
**Version**: 1.0.0
