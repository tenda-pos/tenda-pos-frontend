# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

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
