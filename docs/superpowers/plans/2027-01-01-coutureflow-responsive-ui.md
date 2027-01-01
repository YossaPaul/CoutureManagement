# CoutureFlow responsive UI and multi-workspace verification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve CoutureFlow's visual quality across screen sizes and verify the multi-workspace selection and build without touching production.

**Architecture:** Keep the existing Next.js App Router, React components, Lucide icons, and global CSS. Rebuild the landing page with semantic, named classes and add responsive global component rules; preserve Supabase server-side atelier selection and RLS.

**Tech Stack:** Next.js 15.5, React 19, TypeScript, Supabase SSR, CSS, Vercel Preview.

**Spec:** `docs/superpowers/specs/2027-01-01-coutureflow-responsive-design.md`

## Global Constraints
- Work only on `fix/initial-order-payment`.
- Do not merge to `main` or promote to production.
- Keep XAF and French copy in this pass.
- Do not add styling frameworks or unnecessary dependencies.
- Keep atelier identity and tenant scoping server-derived.

## Review Focus
- At 360px viewport, landing hero, buttons and feature cards fit without horizontal overflow.
- At tablet widths, two-column grids collapse before content becomes cramped.
- Long atelier names, emails and table values do not break page layout.
- Empty and populated tables remain readable inside horizontal scroll containers.
- An unauthorized atelier ID cannot be selected by changing the submitted form value.

---

### Task 1: Responsive landing page

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Preserve existing `/connexion` entry points and Lucide icon dependency.
- Use semantic classes prefixed with `landing`.

- [ ] Replace inline styling with responsive semantic layout and a dashboard preview built from HTML/CSS.
- [ ] Add fluid typography, focus-visible styles, responsive grids and reduced-motion support.
- [ ] Verify through Vercel Preview build and review the generated page source.

### Task 2: Responsive shared atelier UI

**Files:**
- Modify: `app/globals.css`
- Modify: `app/atelier/page.tsx` only if required by the responsive layout.

**Interfaces:**
- Preserve existing class names used by pages and forms.
- No database or auth interface changes.

- [ ] Add safe global sizing, overflow handling, responsive card/form/table rules and touch-friendly controls.
- [ ] Ensure multi-column layouts collapse at tablet/mobile breakpoints.
- [ ] Verify the selection page, atelier home and module page markup against the shared styles.

### Task 3: Multi-workspace and build verification

**Files:**
- Inspect: `lib/atelier.ts`
- Inspect: `app/atelier/selection/page.tsx`
- Inspect: `app/atelier/selection/actions.ts`
- Inspect: Supabase public-table RLS policies.

**Interfaces:**
- Keep `getActiveAtelier()` as the server-side source of the active workspace.
- Keep selection validated by querying the requested atelier under the authenticated user's RLS context.

- [ ] Verify the final Preview deployment is READY and read build logs.
- [ ] Confirm the selection page permits switching when the user has multiple ateliers.
- [ ] Confirm server-side selection rejects an atelier outside the user's RLS-visible memberships.
- [ ] Report the distinction between policy inspection and an end-to-end test requiring two authenticated accounts.

### Task 4: Final review

- [ ] Re-fetch changed files and inspect the final diff.
- [ ] Run the React/Next quality checklist for accessibility, semantic structure, TypeScript and performance.
- [ ] Verify no production deployment was triggered and leave all changes on the feature branch.
