# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [3.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.0.0...v3.0.0) (2026-03-06)


### ⚠ BREAKING CHANGES

* **version:** Application version is now 2.0.0.

### Features

* **version:** bump version to 2.0.0 ([491da76](https://github.com/Tenda-POS/tenda-pos-frontend/commit/491da7658ce4231b0a807d5ec3c210ed41b96429))


### Bug Fixes

* **version:** revert version to 2.0.1 ([6f7eec8](https://github.com/Tenda-POS/tenda-pos-frontend/commit/6f7eec8a4a4dbd190fb5ca81552d4f9c891269cc))

## [3.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v2.0.0...v3.0.0) (2026-03-06)


### ⚠ BREAKING CHANGES

* **version:** Application version is now 2.0.0.

### Features

* **version:** bump version to 2.0.0 ([491da76](https://github.com/Tenda-POS/tenda-pos-frontend/commit/491da7658ce4231b0a807d5ec3c210ed41b96429))

## [2.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.1.3...v2.0.0) (2026-03-06)


### ⚠ BREAKING CHANGES

* **storage:** Image storage mechanism is changing from local filesystem paths to S3 keys. Database schema updates and frontend URL resolution logic are required for continued functionality.

docs(memory): document S3 migration planning and context updates
refactor(auth): enhance logout to handle APP_UPDATE cache clearing
chore(deps): update vite config for PWA skipWaiting/clientsClaim settings

### Features

* **auth:** add user registration route and service endpoint ([48aa714](https://github.com/Tenda-POS/tenda-pos-frontend/commit/48aa714cacb942ec9c4102e3161f2eea00765596))
* **auth:** enhance logout mechanism and track reason ([39ba68b](https://github.com/Tenda-POS/tenda-pos-frontend/commit/39ba68b1b46a2beae07a628577d79a07d11dbb7a))
* **auth:** implement granular cache clearing on logout ([5465cb7](https://github.com/Tenda-POS/tenda-pos-frontend/commit/5465cb70d62e7fcbd01c31753d36db62c1256c7a))
* **offline:** implement core offline synchronization logic ([9c1df80](https://github.com/Tenda-POS/tenda-pos-frontend/commit/9c1df80ad1ee3545f3a9437975a31be36513c8e2))
* **pos:** introduce customer selection/creation modal ([4e7ef28](https://github.com/Tenda-POS/tenda-pos-frontend/commit/4e7ef28dc3309fc122da40fb4ebf1031b3993fa3))
* **profile:** implement marketer application flow ([351f61e](https://github.com/Tenda-POS/tenda-pos-frontend/commit/351f61e8d064300835af14debc2cee48064f5c90))
* **storage:** initiate AWS S3 private bucket migration planning ([3cfcc80](https://github.com/Tenda-POS/tenda-pos-frontend/commit/3cfcc804be64d86cf20f818264e8fe9cc24f15f4))
* **sync:** implement offline mode UI and periodic background sync ([040192c](https://github.com/Tenda-POS/tenda-pos-frontend/commit/040192c26149d55b94cc1b077e030c3c81b5bd28))
* **types:** add quantityType to Product and CreateProductDto ([3d52361](https://github.com/Tenda-POS/tenda-pos-frontend/commit/3d52361b94cd504285d7dbdf4e3aa3314381d73c))
* **ui:** display marketer program status on profile ([b4d4960](https://github.com/Tenda-POS/tenda-pos-frontend/commit/b4d49606a1f59fcd35e1b17503fcdf55f1752875))
* **ui:** migrate CustomerSelectionModal to use native <dialog> element ([add5c09](https://github.com/Tenda-POS/tenda-pos-frontend/commit/add5c095a9c32cc8345aad9255c1b02c9462f5d6))


### Code Refactoring

* **cashier:** restructure receipt printing logic for clarity ([e1c7ec9](https://github.com/Tenda-POS/tenda-pos-frontend/commit/e1c7ec918a8ef1923abca8583e090bae5ee4d7c7))

### [1.1.3](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.1.2...v1.1.3) (2026-03-05)

### [1.1.2](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.1.1...v1.1.2) (2026-03-05)

### [1.1.1](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.1.0...v1.1.1) (2026-03-05)

## [1.1.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.0.4...v1.1.0) (2026-03-05)


### Features

* **cashier:** display customer number on receipt ([4385bae](https://github.com/Tenda-POS/tenda-pos-frontend/commit/4385bae43b1f241f5af49478dad3b62c0b5cd358))

### [1.0.4](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.0.3...v1.0.4) (2026-03-05)

### [1.0.3](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.0.2...v1.0.3) (2026-03-05)


### Code Refactoring

* **users:** update shopper creation endpoint ([b6486c6](https://github.com/Tenda-POS/tenda-pos-frontend/commit/b6486c6744dbb019e40ad90b122ca010b2612c1b))

### [1.0.2](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.0.1...v1.0.2) (2026-03-05)


### Bug Fixes

* **version:** revert version to 1.0.1 ([b871cd8](https://github.com/Tenda-POS/tenda-pos-frontend/commit/b871cd875569f191e2a71ba4c8a51f13ce82fd41))


### Code Refactoring

* **auth:** adjust post-setup and login redirection logic ([dd50b42](https://github.com/Tenda-POS/tenda-pos-frontend/commit/dd50b42883fe3de6ef9f3ba585c372d1c3126f0d))

### [1.0.1](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.0.0...v1.0.1) (2026-03-05)

## [5.1.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v5.0.1...v5.1.0) (2026-03-02)


### Features

* **app:** implement automatic version checking and update notification ([8e9ef10](https://github.com/Tenda-POS/tenda-pos-frontend/commit/8e9ef1092824bac1365ba1d91c78ffec2090c76b))


### Bug Fixes

* **ui:** consolidate and refine login error handling logic ([075c7aa](https://github.com/Tenda-POS/tenda-pos-frontend/commit/075c7aa8545da0986d329294173b5828cc48b926))

### [5.0.1](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v5.0.0...v5.0.1) (2026-03-02)

## [5.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v4.0.0...v5.0.0) (2026-03-02)


### ⚠ BREAKING CHANGES

* The application version is now reported as 4.0.0.

### Features

* bump application version to 4.0.0 ([fd23afd](https://github.com/Tenda-POS/tenda-pos-frontend/commit/fd23afd370431a350ab8feebf2549a6ef2f5ae3a))
* **ui:** enhance login view responsiveness with visual feedback mechanisms ([df99569](https://github.com/Tenda-POS/tenda-pos-frontend/commit/df9956954b6e9869e2b77deea40c68bb03854e50))

## [4.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v3.0.0...v4.0.0) (2026-03-02)


### ⚠ BREAKING CHANGES

* **ci:** Removed `scripts/install-hooks.sh` and `scripts/version-bump.sh`. Automated version bumping via git hooks is deprecated in favor of external version management.

### Miscellaneous Chores

* **ci:** Remove hardcoded version variables from build configurations ([0b280b4](https://github.com/Tenda-POS/tenda-pos-frontend/commit/0b280b44c3f86845a61212fb620a9540c97fbeaf))


### Code Refactoring

* **ci:** replace workflow-based version bumping with script ([6bea15a](https://github.com/Tenda-POS/tenda-pos-frontend/commit/6bea15ac5d1ad2efffac5206e0a01ef21e277ed3))

## [3.0.0](https://github.com/Tenda-POS/tenda-pos-frontend/compare/v1.2.0...v3.0.0) (2026-03-02)


### ⚠ BREAKING CHANGES

* **ci:** The release workflow no longer relies on Git tags (`v*.*.*`) or manual input for versioning. Versioning is now driven by the `APP_VERSION` constant in `frontend/src/constants/version.ts`.

docs(memory): update context and tasks for CI/versioning update
* **settings:** The structure of `BusinessSettings` and related DTOs has changed to include `receiptPaperSize`. Consumers relying on the exact structure of these objects might need updates.

### Features

* **cashier:** display payment details on receipt ([21a7eb8](https://github.com/Tenda-POS/tenda-pos-frontend/commit/21a7eb83a012799774da2f23bbb49e665e76be36))
* **cashier:** enhance receipt printing with paper size configuration ([faa7344](https://github.com/Tenda-POS/tenda-pos-frontend/commit/faa73440ee43e903253841c604372d030890ae5c))
* **ci:** update release workflow and versioning strategy ([1fdc283](https://github.com/Tenda-POS/tenda-pos-frontend/commit/1fdc283b2f6783e177c7195b4c5e9527464eee84))
* **pricing:** introduce flexible product markup calculation mode ([434ffe7](https://github.com/Tenda-POS/tenda-pos-frontend/commit/434ffe7cb117ea6d7ca54bc3c30597eb6fa21a18))
* **settings:** introduce receipt paper size configuration ([bcd8c7f](https://github.com/Tenda-POS/tenda-pos-frontend/commit/bcd8c7f84526d00197820854efd0ed3df11e2041))
* **ui:** introduce dynamic SVG placeholders for missing images ([8b176f1](https://github.com/Tenda-POS/tenda-pos-frontend/commit/8b176f13b19b8a8d209cc7fd0a571db6f442d9c4))
* **version:** bump version to 1.6.0 ([4ac249f](https://github.com/Tenda-POS/tenda-pos-frontend/commit/4ac249fd78e94860b2781a88ea225175b7cf4b30))


### Bug Fixes

* **cashier:** prevent accidental product selection on mobile in POS view ([e9828f7](https://github.com/Tenda-POS/tenda-pos-frontend/commit/e9828f7fa70d6f1623176371e371316aa376cb42))
* **ci:** update sed pattern to properly replace image tag in compose file ([3b9d028](https://github.com/Tenda-POS/tenda-pos-frontend/commit/3b9d028f331b42bd82b725848587d4085c4aa12a))
* **nginx:** remove invalid must-revalidate from gzip_proxied directive ([aedf7c2](https://github.com/Tenda-POS/tenda-pos-frontend/commit/aedf7c2647196cfc250c02eff46fb9b6c95c56a7))
* **ui:** change AppIcon asset extension from svg to png ([3f2331f](https://github.com/Tenda-POS/tenda-pos-frontend/commit/3f2331f8741286f5d25c58e832c2ec2f38413e69))


### Code Refactoring

* **api,auth:** remove verbose console logging from interceptors and initialization ([fef5c51](https://github.com/Tenda-POS/tenda-pos-frontend/commit/fef5c51bca11e26b6e4aa9ddae974257bf2e5d04))
* **ci:** adjust deployment workflow branch triggers ([f8b7009](https://github.com/Tenda-POS/tenda-pos-frontend/commit/f8b70097b472acda11d5d92538b153cc028798cb))
* **ci:** remove deprecated dev deployment workflow ([097dffa](https://github.com/Tenda-POS/tenda-pos-frontend/commit/097dffa537440a53fda1f889e7ddd8ec4515959c))
* **ci:** update deployment path for cosofo-tanzania-pos ([586c610](https://github.com/Tenda-POS/tenda-pos-frontend/commit/586c610bd540aa64c59160b3a2681471c24fd900))
