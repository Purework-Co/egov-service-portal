# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [v1.0.0] - 2026-04-20

### Added

- **eGov Task Management System (FR-001)**: Complete task lifecycle management for government services
  - Task creation with service type selection
  - Task list view with filtering and sorting
  - Task detail view with timeline and history
  - Task status workflow (Pending > In Progress > Completed/Rejected)
  - Task comments and notes
  - Task attachments for document upload
  - Service type management for admins
  - Officer task assignment
  - SLA tracking with due dates
  - Real-time notifications

- **User Management**
  - User CRUD operations
  - Role-based access control (RBAC)
  - Role and permission management
  - Menu access control
  - User profile management

- **Multi-Tenant Architecture**
  - Tenant isolation
  - Tenant-specific configurations
  - Cross-tenant admin access

- **Authentication & Security**
  - NextAuth.js with Google OAuth
  - JWT authentication
  - Redis session storage
  - Role-based permissions

- **Admin Dashboard**
  - Collapsible sidebar navigation
  - Top navbar with user menu
  - Responsive layout
  - Dashboard statistics

- **API Layer**
  - REST API with versioning (/api/v1/)
  - Standard CRUD endpoints
  - Pagination, search, sort, filter
  - JWT authentication

### Changed

- Updated Prisma schema with new models (Task, TaskComment, TaskAttachment, ServiceType)
- Enhanced RBAC system with database-driven permissions
- Improved admin web layout with better UX
- Updated project structure for better organization

### Fixed

- Initial production release - no previous fixes

### Removed

- None

### Breaking Changes

- **Database Schema**: New tables required
- Migration required: Run `npx prisma migrate deploy` to update
- **API Response Format**: Updated to standard format
- **Authentication**: Now requires JWT for API access

---

## [v0.0.1] - Initial Setup

### Added

- Project initialization with Next.js 14+ App Router
- Prisma ORM with PostgreSQL (UUIDv4 as default ID)
- NextAuth.js with Google OAuth
- Shadcn UI components
- Redis for sessions
- Multi-tenant architecture base
- RBAC system (super_admin, admin, manager, user, consultant roles)
- Admin web layout with collapsible sidebar and top navbar
- Prisma migration standardization
- Git usage standardization
- Documentation system with consultant, developer, and documenter workflow

### Documentation

- SDLC guidance
- PRD guidance
- Feature request guidance
- Testing guidance
- Issue report guidance
- API guidance with JWT and Postman collection
- CRUD guidance with pagination, search, sort, filter
- Admin web standardization
- Prisma migration standardization
- Git usage standardization
- Documenter workflow

---

## [Unreleased]

<!-- Add new entries above this section. Use the format:

## [vX.Y.Z] - YYYY-MM-DD

### Added
- New feature description

### Changed
- Change description

### Fixed
- Fix description

### Removed
- Removed feature

-->

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| [v1.0.0] | 2026-04-20 | eGov Task Management System |
| [v0.0.1] | - | Initial setup |
| [Unreleased] | - | Work in progress |

---

## How to Add Entries

When adding new changes, create an entry file in `.opencode/docs/changelog/entries/` using the template:

```markdown
---
title: Feature or Change Name
version: vX.Y.Z
date: YYYY-MM-DD
type: feature|fix|improvement|breaking
related:
  - PRD-XXX
  - BUG-XXX
---

## Summary
Brief description of the change.

## Changes

### Added
- Added item 1
- Added item 2

### Changed
- Changed item 1

### Fixed
- Fixed item 1

### Removed
- Removed item 1
```

Then update this main CHANGELOG.md with the new version.

---

## Version Bump Guidelines

| Change Type | Version Bump |
|-------------|--------------|
| New feature | MINOR (e.g., v1.15.0 → v1.16.0) |
| Bug fix | PATCH (e.g., v1.15.0 → v1.15.1) |
| Breaking change | MAJOR (e.g., v1.15.0 → v2.0.0) |
| Multiple features | MINOR |
| Security fix | PATCH |

---

## Migration Guide (v0.0.1 → v1.0.0)

### Required Steps

1. **Database Migration**
   ```bash
   npx prisma migrate deploy
   ```

2. **Environment Variables**
   - Add new required variables if any
   - Update `.env` template

3. **API Changes**
   - All API endpoints now require JWT authentication
   - Update API clients to include Bearer token

4. **Frontend**
   - Clear browser cache after deployment
   - Re-login required for all users

### Rollback Plan

If issues occur:
1. Contact development team immediately
2.rollback to previous version may be required
3. Database backup recommended before migration

---

*Last updated: 2026-04-20*
*Maintained by: Documenter agent*