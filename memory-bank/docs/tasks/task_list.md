# Task List

## Sprint: Storefront & Business Settings Enhancements

- [x] Add configurable default product placeholder image in Business settings
  - [x] Locate backend settings schema/service and frontend business settings flow
  - [x] Add backend schema/default support for `defaultProductPlaceholderUrl`
  - [x] Replace placeholder URL text field with image upload UX
  - [x] Wire frontend settings types/store to include new field
  - [x] Use configured placeholder URL in product image fallback
  - [x] Validate with frontend and backend builds

## Sprint: Update UX Hardening

- [x] Replace disruptive forced-update modal with non-blocking update badge
  - [x] Keep update detection logic in `useVersionCheck`
  - [x] Show update action in dashboard header and sidebar
  - [x] On click: clear cookies, local/session storage, caches, service workers, logout, hard reload
  - [x] Remove root-level blocking update modal wiring from `App.vue`
  - [x] Validate frontend build

## Sprint: POS UI Polish

- [x] Fix product lightbox image cutoff in POS
  - [x] Replace overflow-based container with centered viewport container
  - [x] Use `object-contain` with bounded dimensions to avoid clipping
  - [x] Validate frontend build
