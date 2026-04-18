# Quick Start Guide - Citizen Issue Tracking & Resolution System

## System Requirements
- **Java**: JDK 17 or higher
- **Maven**: 3.6 or higher
- **MySQL**: 8.0 or higher
- **Git**: 2.25 or higher

## Prerequisites Installation (Windows)

### 1. Install Java Development Kit (JDK 17+)
```bash
# Download from https://www.oracle.com/java/technologies/downloads/
# Or use Windows Package Manager:
winget install Oracle.OpenJDK.17
# Verify installation
java -version
```

### 2. Install Maven
```bash
# Download from https://maven.apache.org/download.cgi
# Extract to a folder (e.g., C:\maven)
# Add to PATH: C:\maven\bin
# Verify installation
mvn -version
```

### 3. Set up MySQL Database
```bash
# Download and install MySQL from https://dev.mysql.com/downloads/mysql/
# During installation, note the root password
# Create database and user for the application

# Connect to MySQL:
mysql -u root -p

# Create database:
CREATE DATABASE citizen_issue_db;
CREATE USER 'ooad_user'@'localhost' IDENTIFIED BY 'ooad_pass123';
GRANT ALL PRIVILEGES ON citizen_issue_db.* TO 'ooad_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## Project Setup

### 1. Clone or Extract Project
```bash
cd d:\6th-sem\OOAD
# If cloning from Git:
git clone [repository-url] OOAD-MINI-PROJECT
cd OOAD-MINI-PROJECT
```

### 2. Verify Project Structure
```
OOAD-MINI-PROJECT/
├── src/
│   ├── main/
│   │   ├── java/com/ooad/citizenissue/
│   │   │   ├── CitizenIssueApplication.java
│   │   │   ├── controller/
│   │   │   ├── service/
│   │   │   ├── repository/
│   │   │   ├── model/
│   │   │   ├── dto/
│   │   │   └── exception/
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── application-dev.properties
│   │       └── templates/
│   └── test/
├── pom.xml
├── project-report.md
├── api-demo-flow.md
├── Postman-Collection.json
└── Use-case-diagrams/
```

### 3. Configure Application Properties
Edit `src/main/resources/application.properties`:

```properties
# Server Configuration
server.port=8080
server.servlet.context-path=/

# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/citizen_issue_db
spring.datasource.username=ooad_user
spring.datasource.password=ooad_pass123
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Hibernate/JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
spring.jpa.properties.hibernate.format_sql=true

# Application Configuration
spring.application.name=citizen-issue-tracking-system
spring.profiles.active=dev

# Logging
logging.level.root=INFO
logging.level.com.ooad.citizenissue=DEBUG
```

## Build and Deployment

### 1. Clean Build
```bash
cd d:\6th-sem\OOAD\OOAD-MINI-PROJECT
mvn clean
```

### 2. Compile Project
```bash
mvn compile
```

### 3. Run Tests (Optional)
```bash
mvn test
```

### 4. Package Application
```bash
mvn package -DskipTests
# Output: target/citizen-issue-tracking-system-1.0.0.jar
```

### 5. Run Application
```bash
# Option A: Run from IDE
# Open in IntelliJ IDEA or Eclipse, right-click App.java → Run

# Option B: Run from command line
java -jar target/citizen-issue-tracking-system-1.0.0.jar

# Or use Maven:
mvn spring-boot:run
```

### 6. Verify Application Started
Check console output for:
```
Started CitizenIssueApplication in X seconds
Tomcat started on port 8080
```

## Testing the APIs

### 1. Using Postman
- Import `Postman-Collection.json` into Postman
- Set base URL: `http://localhost:8080`
- Follow the sequence in collection to test workflows

### 2. Using cURL (Command Line)
```bash
# Register a citizen
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName":"Test",
    "lastName":"User",
    "email":"test@example.com",
    "password":"Pass@123",
    "roleName":"CITIZEN"
  }'

# Login to get token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"Pass@123"
  }'
```

### 3. Using REST Client (VS Code)
- Install "REST Client" extension by Huachao Mao
- Use `api-demo-flow.md` with the REST client plugin

## Demo Flow for Viva

### Step 1: User Registration
- Register 3 users: Citizen, Department Head, Field Officer
- Save returned userIds

### Step 2: Complaint Submission (Citizen)
- Create new complaint with category and location
- View complaint in REPORTED state

### Step 3: Complaint Verification (Dept Head)
- Update complaint status to VERIFIED
- Check status-history endpoint for audit trail

### Step 4: Assignment (Dept Head)
- Create assignment to Field Officer
- Verify complaint transitions to ASSIGNED

### Step 5: Work Progress (Field Officer)
- Add inspection remark with work_percent = 50%
- Verify complaint auto-transitions to IN_PROGRESS

### Step 6: Escalation (If needed)
- Create escalation as Field Officer
- Verify status becomes ESCALATED
- Resolve escalation as Dept Head

### Step 7: Completion (Field Officer)
- Mark assignment as COMPLETED
- Update complaint status to RESOLVED

### Step 8: Closure (Dept Head)
- Update complaint status to CLOSED
- Verify complete status-history timeline

### Step 9: Notifications Check
- View recipient notifications for all lifecycle change events
- Verify notification auto-creation on assignment, escalation, status updates

### Step 10: Performance Report
- Generate report for date range and department
- Verify metrics calculation (avg resolution time, escalation count, etc.)

## Troubleshooting

### Build Errors
- **Maven not found**: Add Maven bin folder to system PATH
- **Java version mismatch**: Check `java -version` matches pom.xml `<source>` tag
- **Port 8080 in use**: Change `server.port` in application.properties

### Database Errors
- **Connection refused**: Ensure MySQL service is running: `net start MySQL80`
- **Database doesn't exist**: Run the SQL commands in Prerequisites section 3
- **Authentication failed**: Verify username/password in application.properties

### Runtime Errors
- **javax.persistence errors**: Ensure JPA dependencies in pom.xml
- **No transactions**: Add `@Transactional` annotation to service methods
- **Null pointer on autowired beans**: Verify `@Service` and `@Repository` annotations present

## Project Structure Documentation

### Controllers (HTTP Entry Points)
- `AuthController`: User registration/login endpoints
- `ComplaintController`: Complaint CRUD and lifecycle operations
- `NotificationController`: Notification retrieval and management
- `PerformanceReportController`: Report generation and retrieval

### Services (Business Logic)
- `ComplaintService`: Complaint lifecycle, validation, and role-based access control
- `AuthService`: User authentication and token generation
- `PerformanceReportService`: Metrics calculation and report generation
- `NotificationService`: Auto-notification creation on events

### Repositories (Data Access)
- `UserRepository`: User query methods
- `ComplaintRepository`: Complaint and status-history persistence
- `AssignmentRepository`: Assignment tracking and queries
- `EscalationRepository`: Escalation record persistence
- `NotificationRepository`: Notification storage and retrieval
- `PerformanceReportRepository`: Report data persistence

### Models (Database Entities)
- 12 entity classes mapping to MySQL tables
- Relationships: Complaint → Assignment, Escalation, StatusHistory, Notification
- Timestamp fields: createdAt, updatedAt for audit trails
- Enums: Status, Role, NotificationType, EscalationLevel

## Additional Resources

- **API Documentation**: Refer to `Postman-Collection.json` and individual controller code
- **UML Diagrams**: See `Use-case-diagrams/` directory
- **Demo Scenarios**: Detailed walkthrough in `api-demo-flow.md`
- **Project Report**: Comprehensive architecture details in `project-report.md`

## Next Steps

1. Follow the database setup instructions
2. Download and configure Maven/Java if not already done
3. Build the project: `mvn clean package`
4. Run the application: `java -jar target/*.jar`
5. Use Postman collection to test all endpoints
6. Execute the demo flow sequence for viva presentation
7. Review the project report for comprehensive documentation
