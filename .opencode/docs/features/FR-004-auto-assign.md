# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-004 |
| **Title** | Auto-Assign Requests to Lowest Workload Officer |
| **Type** | New Feature |
| **Priority** | P1 High |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
Citizen submitted requests should be automatically assigned to the officer with the lowest current workload.

### Detailed Description
When a citizen submits a request:
1. Find all active officers
2. Count their current pending requests
3. Assign to officer with least workload
4. Auto-assignment on server side

### Requirements
- [ ] **REQ-01**: Add auto-assignment in POST /api/v1/requests
- [ ] **REQ-02**: Query officers with request counts
- [ ] **REQ-03**: Select officer with lowest pending count
- [ ] **REQ-04**: Assign officerId when creating request
- [ ] **REQ-05**: Handle no officers available

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | Request auto-assigned to officer | Submit request, check officerId |
| AC-02 | Goes to lowest workload | Submit multiple, verify distribution |