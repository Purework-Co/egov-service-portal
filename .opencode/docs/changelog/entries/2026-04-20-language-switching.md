---
title: Language Switching (EN/ID)
version: v0.1.0
date: 2026-04-20
type: feature
related: []
---

## Summary
Implemented i18n support enabling users to switch between English and Bahasa Indonesia with localStorage persistence.

## Changes

### Added
- i18n configuration with react-i18next (`/src/lib/i18n.ts`)
- English translations (`/src/locales/en.json`)
- Bahasa Indonesia translations (`/src/locales/id.json`)
- LanguageSwitcher component (`/src/components/shared/LanguageSwitcher.tsx`)
- I18nInitializer provider wrapper

### Changed
- `/src/app/layout.tsx` - Added i18n provider
- `/src/components/shared/Header.tsx` - Added LanguageSwitcher

### Fixed
- Async client component error in `/src/app/page.tsx`

## Dependencies Added
- i18next
- react-i18next
- i18next-browser-languagedetector

## Acceptance Criteria
| ID | Criterion | Status |
|----|-----------|--------|
| AC-01 | Language selector visible in UI | ✅ |
| AC-02 | Switching translates all UI text | ✅ |
| AC-03 | Language persists after refresh | ✅ |
| AC-04 | Default is English | ✅ |
| AC-05 | Immediate update | ✅ |