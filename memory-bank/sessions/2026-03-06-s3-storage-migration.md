# Session Log - 2026-03-06

## AWS S3 Private Bucket Migration Planning

### Context
Following production mixed content warnings (HTTP image URLs on HTTPS pages), user decided to migrate image storage from local filesystem to AWS S3 private bucket.

### User Decision
- **Storage Provider**: AWS S3
- **Bucket Type**: Private bucket
- **Access Method**: Presigned URLs for secure, time-limited access

### Current Architecture Analysis

#### Backend Upload Endpoints
1. **Product Images** (`/api/v1/uploads/images`)
   - File: `src/uploads/uploads.controller.ts`
   - Storage: Local disk (`./backend/uploads/products`)
   - Returns: `/uploads/products/{filename}` paths
   - Features: Sharp image processing, thumbnail generation, dimension validation

2. **Business Logo** (`/api/v1/settings/business/upload-logo`)
   - File: `src/settings/settings.controller.ts`
   - Storage: Local disk (`./backend/uploads/business-assets`)
   - Returns: Full HTTP/HTTPS URLs based on `NODE_ENV` and `API_HOST`
   - Features: Thumbnail generation with aspect ratio preservation

3. **Setup Logo** (`/api/v1/init/upload-logo`)
   - File: `src/init/setup.controller.ts`
   - Storage: Local disk (`./backend/uploads/business-assets`)
   - Returns: `/uploads/business-assets/{filename}` paths
   - Features: Similar to business logo upload

#### Static File Serving
- **Location**: `main.ts` lines 62-97
- **Path**: `/uploads` serves `./backend/uploads` directory
- **CORS**: Custom middleware for cross-origin image access
- **Issue**: Only works for local filesystem, not S3

#### Frontend Image Rendering
Files using image URLs directly:
- `src/components/AppLogo.vue` - Business logo
- `src/components/AppIcon.vue` - Business icon
- `src/components/LogoUpload.vue` - Logo upload preview
- `src/components/ImageUpload.vue` - Product image upload preview
- `src/views/Storefront.vue` - Product images in storefront
- `src/views/storefront/ProductDetail.vue` - Product detail images
- `src/views/admin/products/List.vue` - Product list thumbnails

### Implementation Plan

#### Phase 1: Backend S3 Integration
**TASK-200**: Install AWS SDK dependencies
- Add `@aws-sdk/client-s3` (S3 client)
- Add `@aws-sdk/s3-request-presigner` (presigned URL generation)
- Version: Latest v3

**TASK-201**: Create S3 configuration
- Add environment variables:
  - `AWS_S3_REGION` (e.g., us-east-1)
  - `AWS_S3_BUCKET` (bucket name)
  - `AWS_ACCESS_KEY_ID` (IAM credentials)
  - `AWS_SECRET_ACCESS_KEY` (IAM credentials)
  - `S3_PRESIGNED_URL_EXPIRY` (default: 3600 seconds)
- Update `src/config/configuration.ts`
- Add to `.env.example`

**TASK-202**: Create S3 storage service
- File: `src/storage/storage.service.ts`
- Methods:
  - `uploadFile(file: Buffer, key: string, contentType: string)` - Upload to S3
  - `getPresignedUrl(key: string, expiresIn?: number)` - Generate presigned GET URL
  - `deleteFile(key: string)` - Delete from S3
  - `uploadWithThumbnail(file: Buffer, key: string)` - Upload original + thumbnail
- S3 client configuration with credentials
- Error handling and logging

**TASK-203**: Create storage module
- File: `src/storage/storage.module.ts`
- Export `StorageService` as provider
- Import in `AppModule`

**TASK-204**: Update uploads controller
- Inject `StorageService`
- Replace `diskStorage` with S3 upload
- Generate presigned URLs for response
- Keep Sharp processing (resize, validate dimensions)
- Store S3 keys in format: `products/{timestamp}-{random}.{ext}`

**TASK-205**: Update settings controller
- Replace local logo upload with S3
- Generate presigned URL for logo access
- Update business settings to store S3 key
- S3 key format: `business-assets/logo-{timestamp}.{ext}`

**TASK-206**: Update init/setup controller
- Replace local logo upload with S3
- Generate presigned URL for setup flow
- Consistent with settings controller

**TASK-207**: Add presigned URL refresh endpoint
- Endpoint: `GET /api/v1/storage/presigned-url?key={s3Key}`
- Returns fresh presigned URL for expired URLs
- Protected with JWT auth
- Rate limited

**TASK-208**: Remove static file serving
- Remove `/uploads` static middleware from `main.ts`
- Remove CORS middleware for `/uploads`
- Clean up local upload directories (optional migration step)

#### Phase 2: Database Migration
**TASK-209**: Create migration script
- Script: `prisma/migrations/migrate-images-to-s3.ts`
- Read all product images and business logos from DB
- For each local path:
  - Read file from `./backend/uploads`
  - Upload to S3
  - Update DB record with S3 key
  - Generate presigned URL for verification
- Dry-run mode for testing
- Rollback capability

**TASK-210**: Update database schema (if needed)
- Add `s3Key` field to relevant models
- Add `storageType` enum: LOCAL | S3
- Migration for existing records

#### Phase 3: Frontend Updates
**TASK-211**: Create URL utility service
- File: `src/utils/imageUrl.ts`
- Function: `resolveImageUrl(url: string): string`
- Logic:
  - If URL starts with `http://` on HTTPS page → block/warn
  - If URL starts with `https://` → return as-is
  - If relative path → fetch presigned URL from backend
- Centralized image URL resolution

**TASK-212**: Update image components
- `AppLogo.vue` - Use `resolveImageUrl`
- `AppIcon.vue` - Use `resolveImageUrl`
- `LogoUpload.vue` - Use `resolveImageUrl`
- `ImageUpload.vue` - Use `resolveImageUrl`
- `Storefront.vue` - Use `resolveImageUrl`
- `ProductDetail.vue` - Use `resolveImageUrl`
- `admin/products/List.vue` - Use `resolveImageUrl`

**TASK-213**: Add presigned URL refresh mechanism
- Composable: `usePresignedUrl(s3Key: Ref<string>)`
- Auto-refresh URLs before expiry
- Cache presigned URLs in memory
- Handle refresh failures gracefully

**TASK-214**: Update upload components
- Modify upload response handling to expect S3 keys
- Display presigned URLs for preview
- Update form submissions to use S3 keys

#### Phase 4: Security & Operations
**TASK-215**: Configure S3 bucket policy
- Block all public access
- Allow access only from IAM credentials
- Enable versioning for backup
- Configure lifecycle rules for old versions

**TASK-216**: Set up IAM permissions
- Create dedicated IAM user for backend
- Permissions: `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`
- Restrict to specific bucket
- Enable MFA for production credentials

**TASK-217**: Add CloudFront distribution (optional)
- CDN in front of S3 for better performance
- Custom domain for image URLs
- Cache presigned URLs at edge
- Reduce presigned URL generation load

**TASK-218**: Update documentation
- Document S3 setup in README
- Add environment variable documentation
- Migration guide for existing deployments
- Rollback procedures

**TASK-219**: Add monitoring and alerts
- CloudWatch metrics for S3 operations
- Alert on high error rates
- Monitor presigned URL generation performance
- Track storage costs

#### Phase 5: Testing & Deployment
**TASK-220**: Test S3 integration locally
- Upload new images
- Verify presigned URLs work
- Test URL expiry and refresh
- Validate HTTPS enforcement

**TASK-221**: Test migration script
- Run dry-run on production data copy
- Verify all images migrated
- Check presigned URL generation
- Validate DB updates

**TASK-222**: Deploy to staging
- Update environment variables
- Run migration script
- Test all image upload/display flows
- Verify no mixed content warnings

**TASK-223**: Deploy to production
- Backup database before migration
- Update production environment variables
- Run migration script with monitoring
- Verify all images accessible
- Monitor for errors

**TASK-224**: Cleanup
- Remove old local upload directories (after verification)
- Update deployment scripts
- Remove unused multer disk storage code
- Archive migration scripts

### Technical Decisions

#### Presigned URL Strategy
- **Expiry Time**: 1 hour (3600 seconds) default
- **Refresh Strategy**: Frontend auto-refresh 5 minutes before expiry
- **Caching**: In-memory cache with TTL
- **Fallback**: Placeholder image on presigned URL failure

#### S3 Key Structure
```
products/{timestamp}-{random}.{ext}
products/thumb-{timestamp}-{random}.{ext}
business-assets/logo-{timestamp}.{ext}
business-assets/logo-{timestamp}-thumb.{ext}
```

#### Error Handling
- S3 upload failures → return 500 with retry guidance
- Presigned URL generation failures → return cached URL or placeholder
- Migration failures → rollback and alert
- Mixed content detection → block HTTP URLs, log warning

### Dependencies
- `@aws-sdk/client-s3`: ^3.x
- `@aws-sdk/s3-request-presigner`: ^3.x
- Existing: `sharp`, `multer` (for multipart parsing only)

### Environment Variables
```env
# AWS S3 Configuration
AWS_S3_REGION=us-east-1
AWS_S3_BUCKET=tendapos-images
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
S3_PRESIGNED_URL_EXPIRY=3600

# Optional: CloudFront
CLOUDFRONT_DISTRIBUTION_DOMAIN=https://d111111abcdef8.cloudfront.net
CLOUDFRONT_KEY_PAIR_ID=...
CLOUDFRONT_PRIVATE_KEY=...
```

### Next Steps
1. Review and approve implementation plan
2. Start with TASK-200: Install AWS SDK
3. Implement backend S3 service (TASK-201 to TASK-203)
4. Update upload endpoints (TASK-204 to TASK-206)
5. Create migration script (TASK-209)
6. Test in development environment

### Benefits
✅ Eliminates mixed content warnings  
✅ Secure private bucket with presigned URLs  
✅ Scalable cloud storage  
✅ No local filesystem dependencies  
✅ Better performance with CloudFront (optional)  
✅ Centralized image management  
✅ Automatic URL expiry and refresh

### Risks & Mitigations
- **Risk**: Presigned URLs expire during user session
  - **Mitigation**: Auto-refresh mechanism in frontend
- **Risk**: S3 costs increase with traffic
  - **Mitigation**: CloudFront caching, lifecycle policies
- **Risk**: Migration script fails mid-process
  - **Mitigation**: Dry-run mode, rollback capability, database backup
- **Risk**: IAM credentials leak
  - **Mitigation**: Environment variables only, never commit to git, rotate regularly

---

## Status
- **Planning**: Complete
- **Implementation**: Not started
- **Awaiting**: User approval to proceed
