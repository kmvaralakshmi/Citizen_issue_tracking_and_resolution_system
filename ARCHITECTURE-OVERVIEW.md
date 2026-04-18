# Architecture Overview - Citizen Issue Tracking System

## 1. System Architecture

### 1.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                             │
│  (Postman / REST Client / Web UI - to be implemented)       │
└──────────────────────┬──────────────────────────────────────┘
                       │ JSON/HTTP
┌──────────────────────▼──────────────────────────────────────┐
│                  SPRING BOOT APPLICATION                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         REST CONTROLLERS LAYER                       │   │
│  │  ├── AuthController                                  │   │
│  │  ├── ComplaintController                             │   │
│  │  ├── NotificationController                          │   │
│  │  └── PerformanceReportController                     │   │
│  └──────────────────────↓───────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         BUSINESS LOGIC LAYER (Services)              │   │
│  │  ├── ComplaintService (*Transactional)               │   │
│  │  ├── AuthService                                     │   │
│  │  ├── PerformanceReportService                        │   │
│  │  └── NotificationService                             │   │
│  │                                                       │   │
│  │  Features: Role validation, state transitions,       │   │
│  │           event-driven notifications, auditing       │   │
│  └──────────────────────↓───────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │      DATA ACCESS LAYER (JPA Repositories)            │   │
│  │  ├── UserRepository                                  │   │
│  │  ├── ComplaintRepository                             │   │
│  │  ├── AssignmentRepository                            │   │
│  │  ├── EscalationRepository                            │   │
│  │  ├── NotificationRepository                          │   │
│  │  └── StatusHistoryRepository                         │   │
│  └──────────────────────↓───────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
                       │ SQL (JDBC)
┌──────────────────────▼──────────────────────────────────────┐
│                    DATABASE LAYER                            │
│  ┌─────────────────────────────────────────────────────┐    │
│  │         MySQL 8.0 Relational Database               │    │
│  │  ├── Table: users                                   │    │
│  │  ├── Table: complaints                              │    │
│  │  ├── Table: assignments                             │    │
│  │  ├── Table: escalations                             │    │
│  │  ├── Table: inspection_remarks                      │    │
│  │  ├── Table: notifications                           │    │
│  │  ├── Table: status_history (audit trail)            │    │
│  │  └── [Other supporting tables]                      │    │
│  └─────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

## 2. Layered Architecture Pattern

### Controller Layer Responsibilities
- **HTTP Request Binding**: Map HTTP requests to method parameters
- **Content Negotiation**: Handle JSON input/output
- **Status Codes**: Return appropriate HTTP status (200, 201, 400, 404, 403, 500)
- **Cross-Cutting Concerns**: CORS headers, authentication validation

**Example**: ComplaintController routes POST `/api/complaints` to `createComplaint()` service

### Service Layer Responsibilities
- **Business Logic**: Implement core complaint lifecycle rules
- **Validation**: Enforce business constraints (e.g., can't skip from REPORTED directly to RESOLVED)
- **Authorization**: Check user roles before critical operations
- **Transaction Management**: Ensure ACID compliance with `@Transactional` annotations
- **Error Handling**: Catch and convert technical exceptions to business errors
- **Event Triggering**: Auto-create notifications on state changes

**Example**: ComplaintService.updateComplaintStatus() validates user role, checks state transitions, updates database, creates notification, and logs to status-history in a single transaction

### Repository Layer Responsibilities
- **Data Persistence**: Execute SQL queries via JPA/Hibernate
- **Query Derivation**: Use Spring Data custom method naming for simple queries
- **Relationship Loading**: Handle LazyLoading vs EagerLoading of related entities
- **Batch Operations**: Support bulk inserts/updates if needed

**Example**: ComplaintRepository.findByReportedByAndStatus() auto-generates SQL query from method name

## 3. Design Patterns Implemented

### 3.1 MVC (Model-View-Controller) Pattern
- **Model**: JPA entity classes (Complaint, User, Assignment, etc.)
- **View**: JSON responses (DTOs)
- **Controller**: REST endpoints handling HTTP verbs

### 3.2 DAO (Data Access Object) Pattern
- Repository interfaces act as DAO abstraction layer
- Service methods depend on repository contracts, not directly on database
- Enables easy testing by mocking repositories
- Allows switching database implementations without changing service code

### 3.3 DTO (Data Transfer Object) Pattern
- Request DTOs (e.g., CreateComplaintRequest, CreateAssignmentRequest)
- Response DTOs (e.g., ComplaintResponse, AssignmentResponse)
- Advantages: 
  - Decouples API contract from database schema
  - Allows partial data exposure (security)
  - Enables versioning of API contracts

### 3.4 Service Locator / Dependency Injection Pattern
- Spring automatically injects dependencies via `@Autowired` or constructor injection
- Services depend on repository abstractions, not concrete implementations
- Enables loose coupling and testability

```java
@Service
public class ComplaintService {
    private final ComplaintRepository complaintRepository;  // Injected
    private final StatusHistoryRepository statusHistoryRepository;  // Injected
    private final NotificationService notificationService;  // Injected
    
    public ComplaintService(ComplaintRepository repo1, 
                           StatusHistoryRepository repo2,
                           NotificationService service) {
        this.complaintRepository = repo1;
        this.statusHistoryRepository = repo2;
        this.notificationService = service;
    }
}
```

### 3.5 Strategy Pattern (Role-Based Authorization)
- Different authorization strategies based on user role
- `validateUserHasAnyRole(userId, allowedRoles)` utility method
- Service methods call validation before executing business logic

```java
public void escalateComplaint(int complaintId, EscalationRequest request) {
    User user = userRepository.findById(request.getEscalatedByUserId());
    validateUserHasAnyRole(user, ADMIN, DEPT_HEAD, FIELD_OFFICER, CONTRACTOR);
    // Proceed with escalation
}
```

### 3.6 Observer Pattern (Event-Driven Notifications)
- Complaint status changes trigger notification creation
- Notification service is called at key lifecycle points
- Multiple event subscribers can be added in future

**Implementation Points**:
- `createComplaint()` → notifies citizen
- `assignComplaint()` → notifies assignee & citizen
- `escalateComplaint()` → notifies citizen
- `updateComplaintStatus()` → notifies citizen

### 3.7 Template Method Pattern (State Transitions)
- Abstract complaint lifecycle with defined state transitions
- Validation occurs before each state change
- Creating new state transitions follows consistent pattern

```java
private void transitionStatus(Complaint complaint, Status newStatus) {
    // Step 1: Validate transition is allowed
    if (!isValidTransition(complaint.getStatus(), newStatus)) {
        throw new InvalidStatusTransitionException(...);
    }
    
    // Step 2: Update complaint
    complaint.setStatus(newStatus);
    complaintRepository.save(complaint);
    
    // Step 3: Audit trail
    statusHistoryRepository.save(new StatusHistory(...));
    
    // Step 4: Notify stakeholders
    notificationService.createNotification(...);
}
```

### 3.8 Facade Pattern (ComplaintController)
- ComplaintController acts as unified entry point for complaint operations
- Hides internal service complexity (assignment, escalation, notifications)
- Single endpoint (`/api/complaints/{id}`) for different operations

## 4. Request-Response Flow

### Example: Create and Update Complaint Workflow

```
1. HTTP Request → ComplaintController
   POST /api/complaints
   {
     "title": "Pothole",
     "location": "Main Street",
     "reportedBy": 1
   }

2. Controller → Service Layer
   ComplaintService.createComplaint(createRequest)
   
3. Service Validation
   ✓ User exists and has CITIZEN role
   ✓ Category is valid
   ✓ Location has valid coordinates

4. Service → Repository
   complaintRepository.save(new Complaint(...))  // Auto-assigns REPORTED status
   
5. Service → Event Trigger
   notificationService.createNotification(
     recipientUser: citizen,
     type: COMPLAINT_CREATED,
     message: "Your complaint has been logged"
   )

6. Service → Audit
   statusHistoryRepository.save(
     new StatusHistory(
       complaintId, REPORTED, "Complaint created", userId, now()
     )
   )

7. Service → Controller
   Returns ComplaintResponse with complaintId

8. Controller → HTTP Response
   {
     "responseCode": 201,
     "data": {
       "complaintId": 42,
       "status": "REPORTED",
       "createdAt": "2024-03-15T10:30:00Z"
     }
   }

[Later: Dept Head updates Status]
9. HTTP Request → ComplaintController
   PATCH /api/complaints/42/status
   {
     "newStatus": "VERIFIED",
     "statusUpdatedBy": 2
   }

10. Service Validation
    ✓ User has ADMIN or DEPT_HEAD role
    ✓ Status transition REPORTED → VERIFIED is allowed
    ✓ User exists

11. Service → Update
    Complaint.setStatus(VERIFIED)
    Complaint.setVerifiedAt(now())

12. Service → Multi-Event Trigger
    - Create status history entry
    - Create notification for citizen: "Your complaint has been verified"
    - [If next state requires assignment, create assignment notification]

13. Responses propagate back through layers
```

## 5. Database Schema Relationships

### Entity Relationship Diagram (Logical)

```
┌──────────────────┐
│ User             │
│ ─────────────────│ 
│ id (PK)          │
│ firstName        │
│ email (UNIQUE)   │
│ password (BCrypt)│
│ roleId (FK)      │◄─────────┬──────────────────────┐
└──────────────────┘          │                      │
         ▲                     │                      │
         │                     │                      │
         │ reports            │                      │
    ┌────┴──────────────┐     │                      │
    │                   │     │                      │
┌───┴──────────────┐   │   ┌──┴──────────────┐   ┌──┴──────────────┐
│ Complaint        │   │   │ Role             │   │ Department      │
│ ─────────────────│   │   │ ─────────────────│   │ ─────────────────│
│ id (PK)◄─────────┼───┘   │ id (PK) ◄───────┼──┘   │ id (PK)          │
│ status           │       │ roleName        │   │ name             │
│ reportedById (FK)├───────┤                 │   │                 │
│ categoryId (FK)  │       └─────────────────┘   │ departmentId... │
│ location         │                             └──────────────────┘
│ coordinates      │           ▲
│ createdAt        │           │
└───┬──────────────┘      assignedToUserId
    │                          │
    │ has ◄─────────────────────┴───────────────────┐
    │                                                │
│   ├──── Assignment                    Department Head│
│   │                                                │
│   ├──── Escalation                                 │
│   ├──── InspectionRemark                          │
│   ├──── StatusHistory (audit)                      │
│   └──── Notification                               │
```

### Critical Relationships
- **Complaint → StatusHistory**: One-to-Many (audit trail)
- **Complaint → Assignment**: One-to-Many (multiple assignments possible)
- **Complaint → Escalation**: One-to-Many (multiple escalations during lifecycle)
- **Complaint → Notification**: One-to-Many (notifications to multiple users)
- **User → Role**: Many-to-One (role is assigned)

## 6. Transaction Management

### ACID Compliance Strategy

**Atomicity**: `@Transactional` ensures all-or-nothing execution
```java
@Transactional
public void completeAssignment(int assignmentId) {
    Assignment a = assignmentRepository.findById(assignmentId).orElseThrow();
    a.setStatus(COMPLETED);
    assignmentRepository.save(a);  // If next operation fails, this is rolled back
    
    Complaint c = a.getComplaint();
    c.setStatus(IN_PROGRESS);  // Exception here rolls back assignment save
    complaintRepository.save(c);
}
```

**Consistency**: Business rules validated before state changes
- Status transitions cannot skip levels
- User roles cannot be changed without verification
- Foreign key constraints enforced by database

**Isolation**: Database connection pooling isolates concurrent transactions
```properties
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.minimum-idle=5
```

**Durability**: Data persisted to MySQL disk immediately on commit

## 7. Security Architecture

### Authentication Flow
1. User registers with email/password
2. Password hashed with BCrypt (10 rounds) before storage
3. On login, provided password compared with hash
4. JWT/session token returned to client
5. Subsequent requests include token in Authorization header

### Authorization Flow
1. Each service method validates user role
2. `validateUserHasAnyRole()` compares user's role with allowed roles
3. IllegalArgumentException thrown if role mismatch → caught by GlobalExceptionHandler → HTTP 403

### Data Access Control
- Citizens can only see own complaints/notifications
- Department Heads can see team assignments
- Admin can see all data
- Query methods filtered by userId/departmentId

## 8. Error Handling Strategy

### Exception Hierarchy
```
Exception
├── EntityNotFoundException (extend)
│   └── Thrown when resource ID not found
│   └── Handled as HTTP 404
├── IllegalArgumentException (thrown)
│   └── Thrown for invalid state transitions, role violations
│   └── Handled as HTTP 400
├── DataIntegrityViolationException (from Hibernate)
│   └── Thrown for constraint violations (duplicate email, foreign key)
│   └── Handled as HTTP 409 Conflict
└── [Other runtime exceptions]
    └── Handled as HTTP 500
```

### GlobalExceptionHandler
```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<?> handleNotFound(EntityNotFoundException e) {
        return ResponseEntity.status(404).body(new ErrorResponse(e.getMessage()));
    }
    
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<?> handleBadRequest(IllegalArgumentException e) {
        return ResponseEntity.status(400).body(new ErrorResponse(e.getMessage()));
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneric(Exception e) {
        return ResponseEntity.status(500).body(new ErrorResponse("Internal server error"));
    }
}
```

## 9. Performance Considerations

### Database Indexing Strategy
- Primary keys auto-indexed
- Foreign keys indexed for join performance
- Frequently queried columns indexed (email, status, userId)
- Composite indexes for multi-column queries

### Query Optimization
- Read-only transactions for GET operations
- Lazy loading to avoid N+1 queries
- Pagination for large result sets
- Connection pooling for concurrent requests

### Caching Opportunities (Future)
- Cache role list (rarely changes)
- Cache department list
- Cache complaint category list
- User session token caching

## 10. Scalability and Future Extensions

### Horizontal Scaling
- Stateless service layer enables multiple server instances
- MySQL connection pooling with load balancing
- API gateway for request distribution

### Feature Extensions
- **Email/SMS Notifications**: Integrate Twilio or SendGrid
- **Real-time Updates**: Add WebSocket support (Spring Boot WebSocket)
- **Full-Text Search**: Integrate Elasticsearch for complaint search
- **File Management**: Migrate to cloud storage (AWS S3)
- **Mobile App**: REST API already supports mobile client
- **Analytics**: Add data warehouse for BI reporting

### Database Sharding (if needed)
- Shard by complaintId or userId
- Separate read replicas for reporting
- Archive old complaints to separate database

## 11. Development and Testing

### Unit Testing Strategy
- Mock repositories using Mockito
- Test business logic independently
- Test validation rules in service methods
- Test role-based authorization

### Integration Testing Strategy
- Use `@SpringBootTest` with test database
- Test complete workflows (create → assign → complete)
- Test transaction rollback scenarios
- Test exception handling

### Manual Testing
- Postman collection provided for API testing
- Test all state transitions
- Test authorization for each role
- Test concurrent operations

---

**Conclusion**: The architecture follows industry-standard layered patterns with clear separation of concerns, enabling easy maintenance, testing, and future scalability. Security is enforced at multiple levels (authentication, authorization, data access), and the system is designed for high availability and transaction safety.
