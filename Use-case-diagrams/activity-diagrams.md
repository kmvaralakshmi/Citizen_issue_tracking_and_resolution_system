# Activity Diagrams

## 1. Report Complaint

```mermaid
flowchart TD
    A([Start]) --> B[Citizen logs in]
    B --> C[Open complaint form]
    C --> D[Enter title, description, category, and location]
    D --> E[Upload image]
    E --> F{Valid input?}
    F -- No --> D
    F -- Yes --> G[Submit complaint]
    G --> H[System stores complaint]
    H --> I[Set status as REPORTED]
    I --> J[Notify Admin]
    J --> K([End])
```