# Database Schema — Employee Onboarding Assistant

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o| Employee : "has profile"
    User ||--o{ OnboardingTask : "assigns"
    User ||--o{ OnboardingTemplate : "creates"
    User ||--o{ Resource : "uploads"
    User ||--o{ Document : "uploads to AI KB"
    User ||--o{ Notification : "receives"
    User ||--o{ ChatHistory : "owns conversations"
    User ||--o{ ActivityLog : "performs actions"

    Employee ||--o{ OnboardingTask : "assigned tasks"
    OnboardingTemplate ||--o{ OnboardingTask : "generates"
    OnboardingTask ||--o{ Notification : "triggers"
    Employee ||--o{ Notification : "referenced in"

    User {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role "admin | employee"
        string organizationId
        boolean isActive
        date lastLoginAt
    }

    Employee {
        ObjectId _id PK
        ObjectId userId FK,UK
        string employeeId UK
        string fullName
        string email UK
        string department
        string jobRole
        date joiningDate
        ObjectId assignedHrManager FK
        string onboardingStatus "not_started | in_progress | completed"
        string organizationId
        boolean isActive
    }

    OnboardingTask {
        ObjectId _id PK
        string title
        string description
        ObjectId employeeId FK
        ObjectId assignedBy FK
        ObjectId templateId FK
        string category
        string priority "low | medium | high | urgent"
        string status "pending | in_progress | completed"
        date dueDate
        date completedAt
        string organizationId
    }

    OnboardingTemplate {
        ObjectId _id PK
        string name
        string description
        string department
        string jobRole
        array tasks
        ObjectId createdBy FK
        boolean isActive
        string organizationId
    }

    Resource {
        ObjectId _id PK
        string title
        string category
        string fileName
        string originalName
        string mimeType
        number fileSize
        string storagePath
        string accessLevel "all | admin | department"
        array allowedDepartments
        ObjectId uploadedBy FK
        number downloadCount
        string organizationId
    }

    Document {
        ObjectId _id PK
        string title
        string category
        string fileName
        string originalName
        string mimeType
        number fileSize
        string storagePath
        string accessLevel "all | admin | department"
        array allowedDepartments
        string status "processing | indexed | failed"
        number chunkCount
        number pageCount
        array vectorIds
        ObjectId uploadedBy FK
        string organizationId
    }

    Notification {
        ObjectId _id PK
        ObjectId recipientUserId FK
        string type "task_assigned | deadline_upcoming | task_overdue | milestone_completed | system"
        string title
        string message
        ObjectId relatedTaskId FK
        ObjectId relatedEmployeeId FK
        boolean isRead
        date readAt
    }

    ChatHistory {
        ObjectId _id PK
        ObjectId userId FK
        string organizationId
        string title
        array messages
    }

    ActivityLog {
        ObjectId _id PK
        ObjectId actorUserId FK
        string actorName
        string actorRole
        string action
        string entityType
        ObjectId entityId
        string description
        string organizationId
    }
```

---

## 2. Collection Specifications & Indexes

1. **`users`**:
   - Unique index on `{ email: 1 }`.
   - Compound index on `{ organizationId: 1, role: 1 }`.
   - `passwordHash` uses `select: false` so credentials are never serialized in queries by default.

2. **`employees`**:
   - Unique indexes on `{ email: 1 }`, `{ employeeId: 1 }`, and `{ userId: 1 }`.
   - Indexes on `{ organizationId: 1, department: 1 }`, `{ organizationId: 1, onboardingStatus: 1 }`, and text/regex searchable `fullName` & `email`.

3. **`onboardingtasks`**:
   - Compound indexes on `{ employeeId: 1, status: 1 }` and `{ organizationId: 1, dueDate: 1 }`.
   - Computed `effectiveStatus`: returns `'overdue'` whenever `status !== 'completed'` and `dueDate < new Date()`.

4. **`onboardingtemplates`**:
   - Index on `{ organizationId: 1, department: 1, isActive: 1 }`.

5. **`resources`**:
   - Index on `{ organizationId: 1, category: 1, accessLevel: 1 }`.

6. **`documents`**:
   - Index on `{ organizationId: 1, status: 1, accessLevel: 1 }`.

7. **`notifications`**:
   - Compound index on `{ recipientUserId: 1, isRead: 1, createdAt: -1 }`.

8. **`chathistories`**:
   - Compound index on `{ userId: 1, updatedAt: -1 }`.

9. **`activitylogs`**:
   - Compound index on `{ organizationId: 1, createdAt: -1 }`.

---

## 3. Access Isolation Rules

- Employees can only query their own `Employee` profile, their own `OnboardingTask` documents, their own `Notification` records, and their own `ChatHistory`.
- `Resource` and `Document` records enforce `accessLevel` (`all`, `department`, `admin`) and `organizationId` filtering on every API request and inside Pinecone metadata filters.

