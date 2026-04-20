# Feature Request

## Basic Information

| Field | Value |
|-------|-------|
| **Request ID** | FR-006 |
| **Title** | Complete Landing Page Translation |
| **Type** | Enhancement |
| **Priority** | P1 High |
| **Created** | 2026-04-20 |
| **Requested By** | User |

---

## 1. Description

### Summary
Translation on landing page is incomplete. Many static strings show English when Indonesian is selected.

### Detailed Description
- Homepage has static text not using useTranslation
- Server components can't use useTranslation hook
- All user-facing text needs translation keys

### Requirements
- [ ] **REQ-01**: Identify untranslated strings
- [ ] **REQ-02**: Add translations to json files
- [ ] **REQ-03**: Wrap in client component

### Acceptance Criteria
| ID | Criterion | Test Method |
|----|-----------|--------------|
| AC-01 | All text translated | Toggle language, verify |