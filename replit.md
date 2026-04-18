# AskUs – Law Student Resource Platform

## Overview

AskUs is a professional web platform for Indian law college students to access and download study materials. It features subject-wise organization of notes, case laws, previous year papers, important questions, and bare acts.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS (artifacts/askus)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Theme

- Dark navy blue (#0a1628) backgrounds
- Rich gold (#C9A227) accents
- White cards for content
- Playfair Display (serif) + Plus Jakarta Sans (sans-serif)
- Courtroom-inspired professional design

## Artifacts

- **askus** (previewPath: `/`) — Main React frontend at artifacts/askus
- **api-server** (previewPath: `/api`) — Express backend at artifacts/api-server

## Key Features

- 16 law subjects (Constitutional Law, BNS, CrPC, CPC, Evidence Law, etc.)
- 22+ study resources with real download links
- Subject-wise tabbed resource browser (Notes, Case Laws, Previous Papers, etc.)
- Search by subject, topic, case name
- Category and file type badges (Verified, Topper's Notes)
- Public downloads — no login required

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Tables

- `subjects` — Law subjects with name, code, description, semester, course
- `resources` — Study resources with category, file info, download count, verification status

## API Routes

- `GET /api/subjects` — list all subjects
- `GET /api/subjects/:id` — subject details
- `GET /api/subjects/:id/resources` — resources for a subject (filter by category)
- `GET /api/resources` — all resources (filter by category, subjectId)
- `GET /api/resources/latest` — latest uploads
- `GET /api/resources/popular` — most downloaded
- `GET /api/resources/:id/download` — download a resource (increments counter)
- `GET /api/search?q=...` — full-text search
- `GET /api/stats` — platform statistics
- `GET /api/stats/subjects` — per-subject resource counts

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
