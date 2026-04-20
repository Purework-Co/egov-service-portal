# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-003 |
| **Title** | Submitted Requests Not Visible on Dashboards |
| **Type** | Bug Fix |
| **Priority** | P0 Critical |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
After citizen submits a request, it doesn't appear on either supervisor or officer dashboard.

### Detailed Description
- When a citizen submits a request via POST /api/v1/requests, officerId is null
- Supervisor needs to see ALL requests including unassigned
- Officer needs to see requests assigned to them via officerId
- Need to verify filtering logic in API endpoints

### Requirements
- [ ] **REQ-01**: Verify POST /api/v1/requests saves correctly
- [ ] **REQ-02**: Supervisor stats shows all requests
- [ ] **REQ-03**: Officer sees their assigned requests

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | New request visible on supervisor | Submit, check supervisor view |
| AC-02 | Request assigned visible on officer | Verify officer dashboard |