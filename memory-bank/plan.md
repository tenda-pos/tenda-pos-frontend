# Tenda POS Frontend - Implementation Plan

**Last Updated:** 2026-03-07

## Plan Linked to `tasks.md`

1. Prioritize Settings & Receipt Customization (Sprint 11)
   - TASK-210 Add theme customization settings (button/menu highlight colors)
   - TASK-211 Add persisted light/dark mode selection
   - TASK-212 Add receipt design selector with exactly 3 designs
   - TASK-213 Add receipt number prefix setting
   - TASK-214 Rename receipt label from "Served by" to "Salesperson"
   - TASK-215 Deliver 3 receipt design templates end-to-end

2. Prioritize Sales Reports Enhancement (Sprint 10)
   - TASK-200 ✅ Add profit/loss summary card to Sales Reports dashboard
   - TASK-201 ✅ Add product profitability breakdown (revenue/cost/profit/markup)
   - TASK-202 ✅ Add granular operational metrics for admin insights
   - TASK-203 ✅ Integrate advanced report presentation with selected date range context

3. Validate pending verification items (TASK-104, TASK-105, TASK-108, TASK-113)
   - Confirm behavior in POS, receipt rendering, and logout/session paths
   - Convert each to ✅ or keep 🟡 with explicit blocker

4. Complete Sprint 2 remaining work
   - Finish signup/marketer flow gaps (TASK-080..086)
   - Add/verify tests for modified flows

5. Complete Sprint 3 foundational offline layer
   - Implement missing IndexedDB and conflict-resolution pieces (TASK-116, TASK-118, TASK-120..125)
   - Validate reconnect and interval behavior end-to-end

6. Execute Sprint 4 inventory/receipt backlog
   - Deliver schema, UI, and receipt tasks (TASK-143..171)

7. Execute Sprint 5 reports/mobile backlog
   - Deliver reporting + responsive hardening (TASK-175..190)

## Working Rules

- Update `tasks.md` status immediately when scope state changes.
- Keep detailed task evidence in `docs/tasks/task_list.md`.
- Record non-obvious decisions in `decisions.md` and optionally long-form in `docs/decisions/`.
