# State Diagram

```mermaid
stateDiagram-v2
    [*] --> REPORTED
    REPORTED --> VERIFIED : admin verifies complaint
    VERIFIED --> ASSIGNED : department assignment done
    ASSIGNED --> IN_PROGRESS : officer starts work
    IN_PROGRESS --> RESOLVED : work completed
    RESOLVED --> CLOSED : citizen or authority confirms closure
    IN_PROGRESS --> ESCALATED : delay / non-compliance
    ESCALATED --> ASSIGNED : reassigned or reprocessed
    ESCALATED --> IN_PROGRESS : work resumed
    CLOSED --> [*]
```