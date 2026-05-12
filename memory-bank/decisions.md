# Tenda POS Architectural Decisions

## 2026-02-21 - Initial Architecture

### Decision 1: Monorepo Structure

**Decision**: Use npm workspaces for monorepo setup
**Rationale**:

- Shared types between frontend and backend
- Easier dependency management
- Single source of truth for types
  **Status**: Implemented

### Decision 2: Technology Stack

**Frontend**: Vue 3 + TypeScript + Vite + Tailwind CSS
**Backend**: NestJS + TypeScript + Prisma + PostgreSQL
**Rationale**:

- Vue 3 for reactive UI with Composition API
- NestJS for scalable backend architecture
- Prisma for type-safe database access
- PostgreSQL for reliability and features
  **Status**: Implemented

### Decision 3: Authentication Strategy

**Decision**: JWT with refresh tokens + MFA + PIN authentication
**Rationale**:

- JWT for stateless authentication
- Refresh tokens for better UX
- MFA for admin security
- PIN for quick cashier access
  **Status**: Implemented

### Decision 4: Security Implementation

**Decision**: Implement 2026 security standards
**Rationale**:

- Zero Trust architecture
- OWASP Top 10 mitigation
- AI-threat awareness
  **Status**: Implemented

### Decision 5: Offline-First Approach

**Decision**: PWA with IndexedDB for offline storage
**Rationale**:

- Reliable operation in poor connectivity
- Better user experience
- Background sync when online
  **Status**: Configured, UI pending

### Decision 6: Database Schema Design

**Decision**: Optimistic locking with version fields
**Rationale**:

- Prevent concurrent modification issues
- Important for stock management
- Audit trail for compliance
  **Status**: Implemented

### Decision 7: Rate Limiting Strategy

**Decision**: Per-endpoint rate limiting with Redis
**Rationale**:

- Prevent abuse
- Different limits for different operations
- Account lockout for security
  **Status**: Implemented

### Decision 8: Email Configuration

**Decision**: Use Nodemailer with SMTP
**Rationale**:

- Platform agnostic
- Reliable delivery
- Supports templates
  **Status**: Implemented

## 2026-02-22 - Deployment & Setup

### Decision 9: Deployment Strategy

**Decision**: Deploy to Render as separate services (backend, frontend) with external Aiven database/Redis
**Rationale**:

- Separate scaling for frontend and backend
- Managed database reduces operational overhead
- Render provides automatic HTTPS and CDN
- External Redis for production-grade caching
  **Status**: Implemented

### Decision 10: Docker Security Hardening

**Decision**: Multi-stage builds with non-root user, read-only filesystem, dropped capabilities
**Rationale**:

- Minimize attack surface with Alpine base images
- Prevent container escape with security constraints
- Follow 2026 container security best practices
- No-new-privileges and capability dropping
  **Status**: Implemented

### Decision 11: Manual Setup Flow

**Decision**: Remove auto-creation of admin user, implement manual setup via REST API
**Rationale**:

- User controls first admin credentials
- Better security (no default passwords in logs)
- Proper onboarding experience
- Follows industry best practices
  **Status**: Implemented

### Decision 12: TypeScript Configuration

**Decision**: Use inline TypeScript configs instead of extending external packages
**Rationale**:

- Avoid dependency on package structure changes
- Self-contained configuration
- Easier to maintain and debug
- No missing file errors
  **Status**: Implemented

### Decision 13: Remove Shared Package

**Decision**: Remove `@tenda-pos/shared` package and migrate types directly to frontend/backend
**Rationale**:

- Simpler architecture with fewer moving parts
- Types are now co-located with the code that uses them
- Reduces build complexity and dependency management
- Frontend and backend have slightly different type needs
  **Status**: Implemented

### Decision 14: TypeScript Strict Mode

**Decision**: Enable `strict: true` in all tsconfig files
**Rationale**:

- Catches more bugs at compile time
- Enforces better type safety
- Required for production-grade code quality
- Follows 2026 TypeScript best practices
  **Status**: Implemented

### Decision 15: ESLint Flat Config Migration

**Decision**: Migrate backend ESLint config to flat config format (ESLint 9+)
**Rationale**:

- ESLint 9+ requires flat config by default
- Modern configuration format with better plugin support
- Consistent with frontend ESLint setup
- `eslint.config.mjs` is the new standard
  **Status**: Implemented

### Decision 16: Product Images via Dedicated ProductImage Relation + Uploads Module

**Decision**: Store product images in a dedicated `ProductImage` table related to `Product`, and handle uploads through a dedicated backend uploads endpoint with validation + thumbnail generation.
**Rationale**:

- Supports 1 primary image + multiple secondary images (up to 10) with explicit ordering
- Preserves metadata (mime type, dimensions, file size) required for validation and UI rendering
- Enables efficient thumbnail usage in admin list and POS grids
- Keeps product payload extensible versus a single `image` string field
  **Status**: Implemented in code; local DB migration application still required in some environments

### Decision 17: Dual Pricing Display in POS and Admin

**Decision**: Display unitPrice and boxPrice separately in POS product cards and admin product list; resolve cart prices based on quantityType selection
**Rationale**:

- Clear visibility of pricing options for cashiers during checkout
- Admin can see both pricing tiers at a glance in product list
- Cart shows resolved price (unit or box) with visual badge indicator
- Legacy single price shown as reference when dual prices exist
  **Status**: Implemented (Sprint 18)

### Decision 18: Inventory Stats with Dual Value Breakdown

**Decision**: Show Total Inventory Value, Unit Value, Box Value, and Cost Basis in a 4-card grid layout
**Rationale**:

- Clear breakdown of inventory value by quantity type
- Helps identify which stock segment (units vs boxes) holds more value
- Cost basis breakdown shows cost allocation across quantity types
- Compact grid layout fits existing UI design patterns
  **Status**: Implemented (Sprint 18)

## 2026-03-06 - AWS S3 Storage Migration

### Decision 17: AWS S3 Private Bucket for Image Storage

**Decision**: Migrate all image storage from local filesystem to AWS S3 private bucket with presigned URLs
**Rationale**:

- **Security**: Eliminates mixed content warnings (HTTP images on HTTPS pages)
- **Scalability**: Cloud storage scales automatically without filesystem constraints
- **Reliability**: S3 provides 99.999999999% durability with built-in redundancy
- **Access Control**: Private bucket with time-limited presigned URLs (1 hour expiry)
- **Performance**: Optional CloudFront CDN for global edge caching
- **Portability**: No dependency on local server filesystem or network URLs
  **Trade-offs**:
- Additional AWS costs (storage + requests + data transfer)
- Presigned URL complexity (expiry, refresh mechanism)
- Migration effort for existing images
- Dependency on AWS infrastructure
  **Implementation Strategy**:
- Backend: AWS SDK v3 with S3Client and presigned URL generation
- Frontend: Auto-refresh mechanism for expiring URLs
- Migration: Automated script with dry-run and rollback capability
- Security: IAM user with minimal permissions (PutObject, GetObject, DeleteObject)
  **Status**: Planning complete (25 tasks defined), awaiting approval to implement

### Decision 19: CSV Import Field Picker Includes Dual-Pricing Columns

**Decision**: Add `unitPrice` ("Unit Price") and `boxPrice` ("Box Price") to the BulkImport.vue `productFields` array so users can map CSV columns to these fields during bulk product import
**Rationale**:

- Backend now supports `unitPrice` and `boxPrice` in CSV import/export pipeline
- Without frontend field picker entries, users cannot map these columns during import
- Field order placed after `price` to match the backend CSV header order
  **Status**: Implemented

## 2026-04-16 - Marketer Admin Commission UX

### Decision 20: Surface Global Commission Controls in Marketer Management

**Decision**: Expose global marketer commission settings directly in admin marketer management through a dedicated header action and modal form.
**Rationale**:

- Backend already provides admin settings endpoints, but controls were not visible in current admin workflows
- Admins need direct access to global commission defaults without navigating away from marketer operations
- Keeps per-marketer overrides and global defaults in one management context
  **Status**: Implemented

### Decision 21: Keep Global Settings Visible as Read-Only Summary

**Decision**: Add a persistent read-only summary card for global commission settings on the marketer management page.
**Rationale**:

- Reduces modal-open friction for routine operational checks
- Improves confidence before editing per-marketer overrides
- Makes current commission policy immediately discoverable for support/admin troubleshooting
  **Status**: Implemented
