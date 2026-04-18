# Use Case Diagram

```mermaid
flowchart LR
    Citizen[Citizen]
    Admin[Admin]
    Supervisor[Department Head / Supervisor]
    FieldOfficer[Field Officer]
    Contractor[Contractor]

    subgraph System[Citizen Issue Tracking & Resolution System]
        UC1((Register / Login))
        UC2((Report Complaint))
        UC3((View Complaint History))
        UC4((Manage Profile))
        UC5((Verify Complaint))
        UC6((Assign Priority))
        UC7((Categorize Complaint))
        UC8((Send Status Notifications))
        UC9((Assign to Department / Officer))
        UC10((Generate Performance Reports))
        UC11((Add Inspection Remarks))
        UC12((Update Progress / Resolution))
        UC13((Close Complaint))
        UC14((Escalate Complaint))
    end

    Citizen --- UC1
    Citizen --- UC2
    Citizen --- UC3
    Citizen --- UC4

    Admin --- UC5
    Admin --- UC6
    Admin --- UC7
    Admin --- UC8

    Supervisor --- UC9
    Supervisor --- UC10
    Supervisor --- UC14
    Supervisor --- UC12

    FieldOfficer --- UC11
    FieldOfficer --- UC12
    FieldOfficer --- UC13

    Contractor --- UC11
    Contractor --- UC12

    UC2 -. includes .-> UC8
    UC5 -. includes .-> UC6
    UC5 -. includes .-> UC7
    UC9 -. includes .-> UC8
    UC12 -. includes .-> UC11
    UC12 -. may lead to .-> UC13
    UC12 -. may lead to .-> UC14
```