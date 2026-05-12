# Tenda POS Frontend - Implementation Plan

**Last Updated:** 2026-04-18

## Plan Linked to `tasks.md`

1. Maintain documentation alignment
   - Keep `context.md`, `tasks.md`, and `plan.md` synchronized as development continues
   - Treat frontend `package.json` (`5.24.1`) as the canonical frontend version source
   - Reflect cross-project version references using backend `package.json` (`5.25.0`)

2. Preserve completed execution history without re-opening completed work
   - Frontend `tasks.md` currently records completed work through Sprint 21
   - Keep completed storefront, offline sync, reporting, mobile, settings/receipt, CSV, production asset recovery, commission system, rename cleanup, and activation flow fix tasks closed unless a new regression is identified
   - Use future task additions rather than rewriting completed history

3. Keep planned-but-unfinished work explicit
   - Sprint 22 AWS S3 private-bucket image migration tasks are defined (4 frontend tasks) and not yet executed
   - Record any approved S3 implementation work against the relevant task ledger entries when it starts

4. Prioritize the next approved development task
   - Use `tasks.md` as the canonical completion ledger
   - Update task state immediately when implementation begins or completes
   - Record non-obvious decisions in `decisions.md`

5. Keep app updates reliable for non-technical users
   - Use a single shared frontend update-reset flow instead of duplicating destructive cache/service-worker logic in multiple components
   - Suppress repeated update prompts briefly after a forced update reset so the app can reboot cleanly
   - Serve `index.html`, manifest, and service-worker entry files with no-cache headers while keeping hashed assets immutable

6. Current approved implementation focus
   - Preserve the completed Sprint 21 commission system, marketer admin UI, rename cleanup, and activation flow fix as the current frontend baseline
   - Preserve the completed global commission settings UX additions in admin marketer management (settings modal + summary card)
   - Keep pending S3/image-storage tasks explicit until implementation is approved

- **CSV Dual-Pricing Alignment** (April 8, 2026):
  - Added unitPrice/boxPrice to BulkImport.vue field picker dropdown
  - Aligned frontend import UI with backend CSV dual-pricing pipeline changes (unitPrice, boxPrice columns)
  - Verified `vue-tsc --noEmit` passes

## Working Rules

- Update `tasks.md` status immediately when scope state changes.
- Keep detailed task evidence in `docs/tasks/task_list.md`.
- Record non-obvious decisions in `decisions.md` and optionally long-form in `docs/decisions/`.

## Latest Completed Work

- Sprint 26 (MKT26-FE-02): Added customer `VRN` capture in both customer creation entry points (admin Customers registration modal and cashier POS/cart create-customer modal), and aligned frontend user service/auth types with optional `vrn` fields.
- Verification: edited frontend files report no new compile/lint issues; repository-wide `tsc` currently fails on pre-existing unrelated errors (e.g., `src/composables/useCurrency.ts` unused imports).

- Confirmed checkout marketer create popup still exposes and submits both `TIN` and `VRN` fields in POS flow.

- Sprint 26 final residue cleanup: removed non-GET offline interception and queued-order error semantics from shared API request interceptor, and cleaned legacy offline wording/database-name handling in cache utility while keeping full IndexedDB cleanup by app namespace.
- Verification: frontend source grep for offline/PWA runtime symbols returns no matches; `pnpm run type-check` passes.

- Sprint 26 follow-up (full cleanup): removed remaining offline queue UX/state in shopper/POS/storefront, switched order placement call sites to direct `createOrder`, removed obsolete offline/PWA files (composables, components, service store, and PWA type declaration), and aligned mobile sidebar logo routing with dashboard navigation behavior.
- Verification: frontend `pnpm run type-check` and `pnpm run build` pass.

- Sprint 26 (MKT26-FE-01 to CORE26-FE-02): Added optional marketer registration inputs (`TIN`, `Address`, `VRN`) in admin and POS marketer create flows, switched dashboard shell to full-width with fixed true-left collapsible sidebar, made logos route to role dashboard home, and removed active offline sync/PWA runtime wiring (including Vite PWA plugin/deps).
- Verification: frontend `pnpm run type-check` passes.

- Sprint 25 (POS-MKT-01 to POS-MKT-05): Added cashier/admin-only marketer selection in POS checkout, threaded marketerId in order create payload, rendered assigned marketer details on receipts, surfaced marketer-order audit notes in admin marketer detail order history, and added inline marketer creation in POS checkout with post-create auto-selection.
- Verification: frontend `pnpm run type-check` passes.
