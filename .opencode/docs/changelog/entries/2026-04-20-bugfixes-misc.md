---
title: Bug Fixes and Enhancements
version: v0.2.0
date: 2026-04-20
type: feature
related:
  - FR-002
  - FR-003
  - FR-004
  - FR-005
  - FR-006
  - FR-007
  - FR-008
  - FR-009
---

## Summary
Fixed multiple critical bugs and added enhancements for better user experience.

## Changes

### Fixed (FR-002)
- Login redirect now routes officer to /requests and supervisor to /supervisor based on role

### Fixed (FR-003)
- Supervisor can now see all requests
- Officer sees only their assigned requests
- Created new /api/v1/supervisor/requests endpoint

### Added (FR-004)
- Auto-assign new citizen requests to officer with lowest workload
- System automatically selects officer with fewest pending requests

### Fixed (FR-005)
- Category selector now shows category name instead of ID in dropdown

### Fixed (FR-006)
- Landing page translation now complete
- Homepage fully translated to Bahasa Indonesia
- Fixed translation typos in Indonesian locale

### Fixed (FR-007)
- Track Status button visibility improved
- Button now has proper contrast and is readable

### Added (FR-008)
- Auto-refresh after admin panel CRUD actions
- Added router.refresh() to categories and officers management

### Added (FR-009)
- Added NProgress navigation bar
- Shows loading indicator during page navigation

## Technical Changes

### New Files
- src/components/providers/NProgressProvider.tsx
- src/app/api/v1/supervisor/requests/route.ts

### Modified Files
- src/app/(public)/login/page.tsx - role-based redirect
- src/app/(public)/submit/page.tsx - category selector fix
- src/app/page.tsx - translation + client-side fetch
- src/app/(dashboard)/page.tsx - supervisor dashboard
- src/app/(dashboard)/requests/page.tsx - role-based data fetch
- src/app/api/v1/requests/route.ts - auto-assignment
- src/app/api/v1/supervisor/stats/route.ts - all requests
- src/components/shared/categories-client.tsx - auto-refresh
- src/components/shared/officers-client.tsx - auto-refresh
- src/app/globals.css - NProgress styles
- src/app/layout.tsx - NProgress provider

## Dependencies Added
- nprogress
- @types/nprogress

## Acceptance Criteria Verification
| ID | Feature | Status |
|----|---------|--------|
| FR-002 | Login redirect | ✅ |
| FR-003 | Requests visible | ✅ |
| FR-004 | Auto-assign | ✅ |
| FR-005 | Category selector | ✅ |
| FR-006 | Landing translation | ✅ |
| FR-007 | Button visibility | ✅ |
| FR-008 | Auto-refresh | ✅ |
| FR-009 | NProgress bar | ✅ |
