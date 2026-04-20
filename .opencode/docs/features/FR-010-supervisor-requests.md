# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-010 |
| **Title** | Supervisor Login - Citizen Request Not Shown on Request Page |
| **Type** | Bug Fix |
| **Priority** | P0 Critical |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
When logged in as supervisor, citizen requests are not shown on /requests page.

### Detailed Description
- Supervisor login should show ALL citizen requests
- Current filtering may be blocking requests from display

### Requirements
- [ ] Check supervisor requests endpoint for proper data retrieval
- [ ] Fix filtering logic to show all requests to supervisor
- [ ] Verify authentication allows supervisor access to all requests

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | Supervisor sees all citizen requests | Login as supervisor, visit /requests |
| AC-02 | No requests filtered out incorrectly | Compare with database records |