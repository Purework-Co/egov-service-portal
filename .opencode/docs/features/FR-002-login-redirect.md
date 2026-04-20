# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-002 |
| **Title** | Fix Login Dashboard Redirect |
| **Type** | Bug Fix |
| **Priority** | P0 Critical |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
After login, officer and supervisor are not redirected to their correct dashboard pages. Currently all users are redirected to "/".

### Detailed Description
- Officer (role: "officer") should be redirected to /requests (officer dashboard)
- Supervisor (role: "supervisor") should be redirected to /supervisor (supervisor dashboard)
- Need to check role from JWT token and redirect accordingly
- Current bug in src/app/(public)/login/page.tsx line 47: router.push("/")

### Requirements
- [ ] **REQ-01**: Get user role from login API response
- [ ] **REQ-02**: Check role in onSubmit function
- [ ] **REQ-03**: Redirect officer to /requests
- [ ] **REQ-04**: Redirect supervisor to /supervisor

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | Officer redirected to /requests | Login as officer, verify URL |
| AC-02 | Supervisor redirected to /supervisor | Login as supervisor, verify URL |
| AC-03 | Redirect happens automatically | No manual navigation needed |

---

## 2. Technical Notes

### Implementation Approach
Modify src/app/(public)/login/page.tsx:
1. Store role from API response: data.user.role
2. Use conditional: router.push(role === "supervisor" ? "/supervisor" : "/requests")

### Dependencies
- None (existing code modification)