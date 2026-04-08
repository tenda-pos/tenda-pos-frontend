# Tenda POS Frontend - Implementation Plan

**Last Updated:** 2026-03-20

## Plan Linked to `tasks.md`

1. Maintain documentation alignment
   - Keep `context.md`, `tasks.md`, and `plan.md` synchronized as development continues
   - Treat frontend `package.json` (`5.9.1`) as the canonical frontend version source
   - Reflect cross-project version references using backend `package.json` (`5.9.1`)

2. Preserve completed execution history without re-opening completed work
   - Frontend `tasks.md` currently records completed work through Sprint 16
   - Keep completed storefront, offline sync, reporting, mobile, settings/receipt, CSV, and production asset recovery tasks closed unless a new regression is identified
   - Use future task additions rather than rewriting completed history

3. Keep planned-but-unfinished work explicit
   - AWS S3 private-bucket image migration remains planned and not yet executed in this reconciliation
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
   - Preserve the completed order receipt reprint/re-download work as the current receipt baseline
   - Preserve the completed dual stock quantity model, enriched product CSV export/import flow, and production asset URL repair as the current frontend baseline
   - Keep backend/frontend inventory, receipt, CSV, and asset URL representations aligned before closing future related tasks
   - Keep pending S3/image-storage planning explicit until implementation is approved
   - Preserve the latest Sprint 16 outcomes as baseline:
     - Immediate POS cart validation for zero-stock selected quantity type
     - Checkout prevention when any cart line is invalid
     - Bulk stock reset-target controls visual grouping improvements
     - Sales report profitability quantity breakdown (total/units/boxes) in table and CSV
   - Product-list stock value card and consolidated low-stock unit/box display
   - Production stabilization fixes (API base URL stock-value fetch, IndexedDB schema version alignment, favicon path correction)
   - Expense module foundation progress: routes/navigation wired, initial expense list/create UI delivered, frontend expense service scaffolded, receipt upload flow integrated with expense creation, recurring reminder summary cards + due-generation action wired, and budget utilization summary cards wired.
   - Expense reports dashboard with date/dimension filters, summary/trends/breakdown/VAT tables, and CSV export.

- **CSV Dual-Pricing Alignment** (April 8, 2026):
  - Added unitPrice/boxPrice to BulkImport.vue field picker dropdown
  - Aligned frontend import UI with backend CSV dual-pricing pipeline changes (unitPrice, boxPrice columns)
  - Verified `vue-tsc --noEmit` passes

## Working Rules

- Update `tasks.md` status immediately when scope state changes.
- Keep detailed task evidence in `docs/tasks/task_list.md`.
- Record non-obvious decisions in `decisions.md` and optionally long-form in `docs/decisions/`.
