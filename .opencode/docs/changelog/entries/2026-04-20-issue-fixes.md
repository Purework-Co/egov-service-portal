---
title: Issue Fixes and Features Round 2
version: v0.3.0
date: 2026-04-20
type: feature
related:
  - FR-010
  - FR-011
  - FR-012
  - FR-013
  - FR-014
  - FR-015
  - FR-016
  - FR-017
---

## Summary
Fixed multiple issues and added enhancements for better user experience.

## Changes

### Fixed (FR-010)
- Supervisor can now see ALL citizen requests on /requests page

### Fixed (FR-011)
- Supervisor dashboard now displays data/stats correctly
- Fixed authentication cookie passing to stats API

### Fixed (FR-012)
- Sidebar dashboard links now redirect correctly
- Officer: /requests, Supervisor: /supervisor

### Added (FR-013)
- Login redirects to admin panel based on role
- Header shows user name when logged in
- Added logout functionality

### Added (FR-014)
- Auto-refresh after status update on request detail
- Auto-refresh after adding notes
- Uses revalidatePath() for server data refresh

### Fixed (FR-015)
- Tracking now requires only ticket ID (no email)
- Simplified tracking form

### Added (FR-016)
- Tracking URL supports ?id=TICKET_ID query param
- Pre-fills form from URL
- Auto-fetches on page load

### Added (FR-017)
- Copy button on ticket ID after submission
- Shows "Copied!" feedback