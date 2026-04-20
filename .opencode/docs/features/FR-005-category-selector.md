# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-005 |
| **Title** | Category Selector Shows ID Instead of Name |
| **Type** | Bug Fix |
| **Priority** | P1 High |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
Category selector shows category ID instead of category name in dropdown.

### Detailed Description
- SelectItem uses value={category.id}
- User sees UUID like "abc-123" instead of "Business License"
- Should show name to user, store id internally

### Requirements
- [ ] **REQ-01**: Show category.name in dropdown display
- [ ] **REQ-02**: Store category.id as value

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | Shows name not ID | Check dropdown options |