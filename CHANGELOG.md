# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [4.3.2](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v4.3.1...v4.3.2) (2026-03-10)

### [4.3.1](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v4.3.0...v4.3.1) (2026-03-10)


### Bug Fixes

* **ci:** force recreation of services in workflow ([0bdfbf5](https://github.com/Tenda-POS/tenda-pos-frontend/commit/0bdfbf5b9b10d6170b5b93ad44346130aafd1911))


### Documentation

* update memory bank ([618c5db](https://github.com/Tenda-POS/tenda-pos-frontend/commit/618c5db7f736d694f19db3f6e1ad84bbf1a49bc8))


### Code Refactoring

* **db:** bump offline database version to 2 ([18c5bda](https://github.com/Tenda-POS/tenda-pos-frontend/commit/18c5bda4e2ff3c58affc3ea2f4fcc11bdd70e901))

## [4.3.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v4.2.0...v4.3.0) (2026-03-10)


### Features

* **pwa:** implement robust application update reset flow ([88f5935](https://github.com/Tenda-POS/tenda-pos-frontend/commit/88f593524b45690ca40ff7495ada8bec1dbd6900))

## [4.2.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v4.0.0...v4.2.0) (2026-03-10)


### Features

* **order:** enhance order creation with detailed customer and pricing fields ([1f1202e](https://github.com/Tenda-POS/tenda-pos-frontend/commit/1f1202e5890b5fd2db0f14ab8fa4b75b9cbb218b))
* **version:** bump version to 4.1.0 ([33ad212](https://github.com/Tenda-POS/tenda-pos-frontend/commit/33ad212f3b65ce81de5a24b2c2db0814daf0c2ea))


### Bug Fixes

* **memory:** update context log regarding POS pricing hardening ([225811f](https://github.com/Tenda-POS/tenda-pos-frontend/commit/225811fcf01ca606351309ad43710872a9c90cc6))


### Documentation

* **memory:** record recent context updates in context.md ([f0bc028](https://github.com/Tenda-POS/tenda-pos-frontend/commit/f0bc028be646568756be26f0222804b504dc3e7f))

## [4.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.6.0...v4.0.0) (2026-03-07)


### ⚠ BREAKING CHANGES

* Application version is now 3.0.0.
* **ui:** `useNetworkStatus.ts` API has changed significantly. It now returns `networkState`, `isUnstable`, `stateColor`, `stateIcon`, `stateTooltip`, and `checkConnection`. Consumers relying on the old `isOnline`/`isOffline` structure should update.

feat(products): add quantityType field to product definition

docs(memory): update context and tasks for new status components and product field

### Features

* bump version to 3.0.0 ([f160670](https://github.com/Tenda-POS/tenda-pos-frontend/commit/f1606701f5cca6b2cc27b263fc090599adfc1c84))
* **docs:** introduce responsive design guidelines documentation ([e01d205](https://github.com/Tenda-POS/tenda-pos-frontend/commit/e01d205b1a1a52ecb213c325b53189f75c99e5de))
* **settings:** implement theme and receipt customization ([11ad883](https://github.com/Tenda-POS/tenda-pos-frontend/commit/11ad883f91cb900a53ec97ab0c1e44e0fd92df92))
* **ui:** introduce network and sync status indicators ([584be33](https://github.com/Tenda-POS/tenda-pos-frontend/commit/584be33b3acaad883a9d407417cbc9fc2dd7d05b))


### Code Refactoring

* **sync:** Migrate offline orders to IndexedDB and improve sync logic ([3c47b76](https://github.com/Tenda-POS/tenda-pos-frontend/commit/3c47b7663fe218e0be99eb2e2e0270593784cd23))

## [3.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.6.0...v3.0.0) (2026-03-07)


### ⚠ BREAKING CHANGES

* **ui:** `useNetworkStatus.ts` API has changed significantly. It now returns `networkState`, `isUnstable`, `stateColor`, `stateIcon`, `stateTooltip`, and `checkConnection`. Consumers relying on the old `isOnline`/`isOffline` structure should update.

feat(products): add quantityType field to product definition

docs(memory): update context and tasks for new status components and product field

### Features

* **docs:** introduce responsive design guidelines documentation ([e01d205](https://github.com/Tenda-POS/tenda-pos-frontend/commit/e01d205b1a1a52ecb213c325b53189f75c99e5de))
* **settings:** implement theme and receipt customization ([11ad883](https://github.com/Tenda-POS/tenda-pos-frontend/commit/11ad883f91cb900a53ec97ab0c1e44e0fd92df92))
* **ui:** introduce network and sync status indicators ([584be33](https://github.com/Tenda-POS/tenda-pos-frontend/commit/584be33b3acaad883a9d407417cbc9fc2dd7d05b))


### Code Refactoring

* **sync:** Migrate offline orders to IndexedDB and improve sync logic ([3c47b76](https://github.com/Tenda-POS/tenda-pos-frontend/commit/3c47b7663fe218e0be99eb2e2e0270593784cd23))

## [2.6.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.5.0...v2.6.0) (2026-03-07)


### Features

* **orders:** enhance stats calculation and date handling in Orders view ([5069a43](https://github.com/Tenda-POS/tenda-pos-frontend/commit/5069a434a1765abb312e4e31aa5f3233795655b6))
* **storefront:** initialize cart on layout mount ([750593d](https://github.com/Tenda-POS/tenda-pos-frontend/commit/750593db2ef19705fe4a8137c596c6e30be3ce72))


### Code Refactoring

* **assets:** Improve image loading resilience and placeholder handling ([0c7a798](https://github.com/Tenda-POS/tenda-pos-frontend/commit/0c7a7983cb941f3ee0d6243db7098a5dcd27fe15))
* **storefront:** centralize logo routing logic and remove guest checkout modal ([bb80670](https://github.com/Tenda-POS/tenda-pos-frontend/commit/bb8067007beb391cedfb78497607f3b1e6f263c0))
* **ui:** Consolidate and reorganize storefront layout components ([69d4678](https://github.com/Tenda-POS/tenda-pos-frontend/commit/69d46786a46753a034e2516a61514d4c4c446220))

## [2.5.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.4.0...v2.5.0) (2026-03-07)


### Features

* **memory:** introduce Sprint 11 planning for settings customization ([e098cd2](https://github.com/Tenda-POS/tenda-pos-frontend/commit/e098cd27be828a9b0af6b987265da91d5ea7f717))
* **reports:** complete sales report enhancement and metrics ([7b572e5](https://github.com/Tenda-POS/tenda-pos-frontend/commit/7b572e55e16bd61207e693783f6c08ed20271261))
* **reports:** enhance sales statistics with profitability metrics ([cebbaf4](https://github.com/Tenda-POS/tenda-pos-frontend/commit/cebbaf49ceb6b40162fdd1cafe80a110dcc8b4ba))


### Documentation

* **memory:** record planning session for settings and receipt features ([ceb0aee](https://github.com/Tenda-POS/tenda-pos-frontend/commit/ceb0aee9ea754ae2fb91040fc27c33b2d5f7b511))

## [2.4.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.3.0...v2.4.0) (2026-03-07)


### Features

* **memory:** introduce Sprint 10 tracking in tasks documentation ([84f517e](https://github.com/Tenda-POS/tenda-pos-frontend/commit/84f517e0c1d224e95f00c9197ceec4f56bfbe036))


### Code Refactoring

* **memory:** restructure documentation layout and task tracking ([86e5be8](https://github.com/Tenda-POS/tenda-pos-frontend/commit/86e5be84ba374b1e4f8f63ecb78e80d3761ecde3))

## [2.3.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.2.3...v2.3.0) (2026-03-07)


### Features

* **settings:** implement business placeholder upload endpoint ([7c95063](https://github.com/Tenda-POS/tenda-pos-frontend/commit/7c950634f55a1951956fee53071a60a87a0cd149))
* **settings:** implement configurable default product placeholder image ([892609c](https://github.com/Tenda-POS/tenda-pos-frontend/commit/892609ce9be0b8d35bf307a098068ea1237a7a32))


### Bug Fixes

* **ui:** correct product lightbox image clipping and filtering ([161f98b](https://github.com/Tenda-POS/tenda-pos-frontend/commit/161f98bfda59f377fce0343374cfa3198f6e6ecc))


### Code Refactoring

* **pwa:** remove deprecated update notification logic and implement hard refresh on update ([abed007](https://github.com/Tenda-POS/tenda-pos-frontend/commit/abed00703971486f762e6a06f812e874e1c7c714))
* **settings:** normalize image URLs in settings views ([6fc5ce0](https://github.com/Tenda-POS/tenda-pos-frontend/commit/6fc5ce04a58332bde5cea35ff447693c150a836e))
* **sync:** improve queued order retry logging and IDB update logic ([906b333](https://github.com/Tenda-POS/tenda-pos-frontend/commit/906b333dba96b3785f6b0857e8b7786d40390379))
* **sync:** simplify optional progress callback handling ([4ca5d65](https://github.com/Tenda-POS/tenda-pos-frontend/commit/4ca5d655a9ad28327a7ab21b54e10dc2691d740e))
* **ui:** decouple offline indicator visibility from network status ([9569d3a](https://github.com/Tenda-POS/tenda-pos-frontend/commit/9569d3aaf42bae99aba92456e7c95c2c4d9aa8d2))
* **ui:** remove unnecessary hover opacity transition on price edit button ([ba40139](https://github.com/Tenda-POS/tenda-pos-frontend/commit/ba40139f6abe50370cdc8d0eb360aca28a2939ec))
* **version:** switch version check logic from timestamp to semantic versioning ([0252c6b](https://github.com/Tenda-POS/tenda-pos-frontend/commit/0252c6b5f6e164cb8cf0b186fc09ff73c32c1a2e))

### [2.2.3](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.2.2...v2.2.3) (2026-03-07)


### Code Refactoring

* **payment:** isolate storefront payment logic and update API usage ([b7150a4](https://github.com/Tenda-POS/tenda-pos-frontend/commit/b7150a4e416147fd1c0d19b390ac05cc9149766c))

### [2.2.2](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.2.1...v2.2.2) (2026-03-06)


### Code Refactoring

* **network:** initialize network status listeners lazily ([a1e969c](https://github.com/Tenda-POS/tenda-pos-frontend/commit/a1e969cb921547b9d7ec6d00af6b238ea74a5a1c))

### [2.2.1](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.2.0...v2.2.1) (2026-03-06)

## [2.2.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.1.0...v2.2.0) (2026-03-06)

## [2.1.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.0.1...v2.1.0) (2026-03-06)

### [2.0.1](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.0.0...v2.0.1) (2026-03-06)


### ⚠ BREAKING CHANGES

* **version:** Application version is now 2.0.0.

### Features

* **reports:** add inventory reports view and routing ([5a7355e](https://github.com/Tenda-POS/tenda-pos-frontend/commit/5a7355ed2a5685e127aa4cd773d0b1205724fecd))
* **version:** bump application version to 2.0.0 ([d551d10](https://github.com/Tenda-POS/tenda-pos-frontend/commit/d551d106f5368f7bb01cb9fa9ec458386ed5d39a))


### Documentation

* **sprints:** update sprint plan README structure and status ([b963ffb](https://github.com/Tenda-POS/tenda-pos-frontend/commit/b963ffbe15d35669cd4abe08bf6d5373521caa05))

## [2.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v3.0.0...v2.0.0) (2026-03-06)


### ⚠ BREAKING CHANGES

* **ci:** The `/version` endpoint response structure is now expected to include `deployedAt` (string timestamp) and `buildHash`. The client-side version comparison logic has shifted from comparing semantic version strings to comparing deployment timestamps.

docs(memory): update context and tasks for release automation setup

### Features

* **ci:** automate GitHub release creation and version check ([9351eda](https://github.com/Tenda-POS/tenda-pos-frontend/commit/9351eda9caaf7e65d5f1154de9f562d8e0a6f6e2))

# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.
