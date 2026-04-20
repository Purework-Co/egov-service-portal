# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-009 |
| **Title** | Add NProgress Navigation Bar |
| **Type** | New Feature |
| **Priority** | P2 Medium |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
Add progress bar at top of page to show navigation loading state.

### Detailed Description
- Show bar when user clicks link
- Hide when page is ready
- User click -> loading bar appears -> new page -> complete

### Requirements
- [ ] **REQ-01**: Install nprogress
- [ ] **REQ-02**: Add to layout.tsx
- [ ] **REQ-03**: Configure for Next.js navigation

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | Bar shows on navigation | Click link, observe |