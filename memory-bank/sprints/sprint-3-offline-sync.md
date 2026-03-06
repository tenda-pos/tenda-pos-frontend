# Sprint 3: Offline Sync System

**Duration**: Week 3  
**Priority**: High  
**Status**: Not Started  
**Start Date**: TBD  
**End Date**: TBD  
**Completed**: 0/28 tasks  
**Progress**: 0%

---

## Sprint Goals

1. Implement IndexedDB infrastructure for offline data storage
2. Build intelligent sync system with conflict resolution
3. Create network status monitoring
4. Enable offline checkout with auto-sync

---

## Tasks

### Data Sync Infrastructure (Frontend)

- [ ] **TASK-115**: Create `useSyncManager` composable
  - **Component**: Frontend - Composables
  - **Effort**: 4 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Composable exports sync functions
    - `syncProducts()`, `syncCategories()`, `syncSettings()`
    - `syncAll()` function
    - `lastSyncTime` reactive ref
    - `isSyncing` reactive ref
    - Error handling with retry logic

- [ ] **TASK-116**: IndexedDB schema for offline data
  - **Component**: Frontend - IndexedDB
  - **Effort**: 4 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - Database: `tendapos-offline`
    - Store: `products` (id, data, updatedAt, syncedAt)
    - Store: `categories` (id, data, updatedAt, syncedAt)
    - Store: `settings` (key, data, updatedAt, syncedAt)
    - Store: `orders-queue` (id, orderData, createdAt, syncAttempts, lastSyncAttempt)
    - Store: `sync-metadata` (key, timestamp, status, error)
    - Indexes on updatedAt and syncedAt

- [ ] **TASK-117**: Pull products, categories, settings on login
  - **Component**: Frontend - Auth store, Sync manager
  - **Effort**: 3 hours
  - **Dependencies**: TASK-115, TASK-116
  - **Acceptance Criteria**:
    - Trigger sync on successful login
    - Fetch all products from API
    - Fetch all categories from API
    - Fetch business settings from API
    - Store in IndexedDB with timestamps
    - Show loading indicator
    - Handle API errors gracefully

- [ ] **TASK-118**: Store data with timestamps in IndexedDB
  - **Component**: Frontend - IndexedDB utils
  - **Effort**: 3 hours
  - **Dependencies**: TASK-116
  - **Acceptance Criteria**:
    - `saveToIndexedDB(store, data)` function
    - Add `syncedAt` timestamp (current time)
    - Preserve `updatedAt` from server
    - Batch insert for performance
    - Transaction support
    - Error handling

- [ ] **TASK-119**: Configurable sync interval
  - **Component**: Frontend - Environment, Sync manager
  - **Effort**: 2 hours
  - **Dependencies**: TASK-115
  - **Acceptance Criteria**:
    - `VITE_SYNC_INTERVAL_MINUTES` env variable (default: 15)
    - Start periodic sync on app init
    - Stop sync on logout
    - Respect interval between syncs
    - Manual sync bypasses interval

### Sync Logic (Frontend)

- [ ] **TASK-120**: Implement timestamp-based conflict resolution
  - **Component**: Frontend - Sync manager
  - **Effort**: 4 hours
  - **Dependencies**: TASK-118
  - **Acceptance Criteria**:
    - Compare `server.updatedAt` vs `local.updatedAt`
    - Server wins if `server.updatedAt > local.updatedAt`
    - Local wins if `local.updatedAt > server.updatedAt`
    - Log conflicts for debugging
    - Conflict resolution strategy documented

- [ ] **TASK-121**: Server data wins for products/categories
  - **Component**: Frontend - Sync manager
  - **Effort**: 2 hours
  - **Dependencies**: TASK-120
  - **Acceptance Criteria**:
    - Products: always use server data if newer
    - Categories: always use server data if newer
    - Settings: always use server data if newer
    - Update local IndexedDB with server data
    - Update `syncedAt` timestamp

- [ ] **TASK-122**: Local data wins for orders
  - **Component**: Frontend - Sync manager
  - **Effort**: 2 hours
  - **Dependencies**: TASK-120
  - **Acceptance Criteria**:
    - Orders: always push local to server
    - Never overwrite local orders with server data
    - Mark as synced after successful push
    - Keep in queue if push fails

- [ ] **TASK-123**: Merge strategy for orders queue
  - **Component**: Frontend - Sync manager
  - **Effort**: 3 hours
  - **Dependencies**: TASK-122
  - **Acceptance Criteria**:
    - Push all queued orders to server
    - Remove from queue on success
    - Increment `syncAttempts` on failure
    - Max 5 retry attempts
    - Exponential backoff between retries
    - Alert user if order fails after 5 attempts

- [ ] **TASK-124**: Background sync worker
  - **Component**: Frontend - Sync manager
  - **Effort**: 4 hours
  - **Dependencies**: TASK-119, TASK-120
  - **Acceptance Criteria**:
    - Interval-based sync (every N minutes)
    - Runs in background
    - Doesn't block UI
    - Updates sync status
    - Handles errors silently
    - Logs sync activity

- [ ] **TASK-125**: Auto-sync on network reconnect
  - **Component**: Frontend - Network monitor, Sync manager
  - **Effort**: 3 hours
  - **Dependencies**: TASK-124
  - **Acceptance Criteria**:
    - Listen to `online` event
    - Trigger sync immediately on reconnect
    - Show "Syncing..." notification
    - Update sync status
    - Handle sync errors

### UI Components (Frontend)

- [ ] **TASK-126**: Create `SyncStatus` component for header
  - **Component**: Frontend - SyncStatus.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-115
  - **Acceptance Criteria**:
    - Display last sync time
    - Display sync status icon (success/failure/syncing)
    - Manual sync button
    - Tooltip with details
    - Responsive design
    - Positioned in header

- [ ] **TASK-127**: Create `SyncStatus` component for footer
  - **Component**: Frontend - SyncStatus.vue (reusable)
  - **Effort**: 1 hour
  - **Dependencies**: TASK-126
  - **Acceptance Criteria**:
    - Same component as header
    - Positioned in footer
    - Smaller size for footer
    - Same functionality

- [ ] **TASK-128**: Display "Last sync: [time]" with icon
  - **Component**: Frontend - SyncStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-126
  - **Acceptance Criteria**:
    - Format: "Last sync: 5 minutes ago"
    - Green checkmark icon for success
    - Red X icon for failure
    - Spinner icon for syncing
    - Relative time updates every minute

- [ ] **TASK-129**: Manual sync icon (refresh)
  - **Component**: Frontend - SyncStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-126
  - **Acceptance Criteria**:
    - Refresh icon button
    - Spin animation on click
    - Triggers manual sync
    - Disabled during sync
    - Tooltip: "Sync now"

- [ ] **TASK-130**: Disable manual sync if interval hasn't elapsed
  - **Component**: Frontend - SyncStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-129
  - **Acceptance Criteria**:
    - Check time since last sync
    - Disable if < interval
    - Tooltip: "Next sync in X minutes"
    - Allow if user is admin (override)
    - Visual feedback (grayed out)

- [ ] **TASK-131**: Tooltip with sync details
  - **Component**: Frontend - SyncStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-128
  - **Acceptance Criteria**:
    - Hover tooltip
    - Show last sync time
    - Show sync status
    - Show error message if failed
    - Show next sync time
    - Show "Syncing..." if in progress

### Network Status (Frontend)

- [ ] **TASK-132**: Create `useNetworkStatus` composable
  - **Component**: Frontend - Composables
  - **Effort**: 3 hours
  - **Dependencies**: None
  - **Acceptance Criteria**:
    - `isOnline` reactive ref
    - `isUnstable` reactive ref
    - `networkSpeed` reactive ref
    - Listen to online/offline events
    - Ping backend to verify connectivity
    - Detect unstable connection (slow/intermittent)

- [ ] **TASK-133**: Detect online/offline/unstable states
  - **Component**: Frontend - Network monitor
  - **Effort**: 4 hours
  - **Dependencies**: TASK-132
  - **Acceptance Criteria**:
    - Online: `navigator.onLine && ping successful`
    - Offline: `!navigator.onLine`
    - Unstable: `navigator.onLine && ping failed/slow`
    - Ping timeout: 5 seconds
    - Retry ping 3 times before marking offline
    - Update state every 30 seconds

- [ ] **TASK-134**: Network status indicator in header/footer
  - **Component**: Frontend - NetworkStatus.vue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-132
  - **Acceptance Criteria**:
    - Status indicator in header
    - Status indicator in footer
    - Small, non-intrusive design
    - Positioned near sync status
    - Responsive layout

- [ ] **TASK-135**: Visual states (Green/Yellow/Red)
  - **Component**: Frontend - NetworkStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-134
  - **Acceptance Criteria**:
    - Green dot: Online
    - Yellow dot: Unstable
    - Red dot: Offline
    - Smooth color transitions
    - Pulsing animation for unstable
    - Icon changes with state

- [ ] **TASK-136**: Tooltip with network details
  - **Component**: Frontend - NetworkStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-135
  - **Acceptance Criteria**:
    - Hover tooltip
    - Show connection status
    - Show last ping time
    - Show ping latency (if online)
    - Show "Offline mode" message if offline

- [ ] **TASK-137**: Non-disruptive notification on status change
  - **Component**: Frontend - NetworkStatus.vue
  - **Effort**: 2 hours
  - **Dependencies**: TASK-135
  - **Acceptance Criteria**:
    - Small toast on status change
    - Auto-dismiss after 3 seconds
    - "You are now online" (green)
    - "Connection unstable" (yellow)
    - "You are offline" (red)
    - Don't show on initial load

### Offline Checkout (Frontend)

- [ ] **TASK-138**: Allow checkout when offline
  - **Component**: Frontend - POS, Checkout
  - **Effort**: 3 hours
  - **Dependencies**: TASK-132
  - **Acceptance Criteria**:
    - Checkout button enabled when offline
    - Show "Offline mode" indicator
    - Validate cart locally
    - Create order object
    - Don't call API

- [ ] **TASK-139**: Queue orders in IndexedDB
  - **Component**: Frontend - Orders queue
  - **Effort**: 3 hours
  - **Dependencies**: TASK-138, TASK-116
  - **Acceptance Criteria**:
    - Save order to `orders-queue` store
    - Generate local order ID
    - Store order data with timestamp
    - Set `syncAttempts` to 0
    - Show success message
    - Clear cart after queuing

- [ ] **TASK-140**: Auto-sync queued orders on reconnect
  - **Component**: Frontend - Sync manager
  - **Effort**: 3 hours
  - **Dependencies**: TASK-139, TASK-125
  - **Acceptance Criteria**:
    - Trigger on network reconnect
    - Push all queued orders to server
    - Update order IDs with server IDs
    - Remove from queue on success
    - Keep in queue on failure
    - Show sync progress

- [ ] **TASK-141**: Show "Offline - will sync when online" message
  - **Component**: Frontend - Checkout
  - **Effort**: 1 hour
  - **Dependencies**: TASK-138
  - **Acceptance Criteria**:
    - Message displayed during offline checkout
    - Clear, reassuring language
    - "Order saved. Will sync when online."
    - Show queued orders count
    - Link to view queued orders

- [ ] **TASK-142**: Retry failed syncs with exponential backoff
  - **Component**: Frontend - Sync manager
  - **Effort**: 4 hours
  - **Dependencies**: TASK-123
  - **Acceptance Criteria**:
    - Retry intervals: 1min, 2min, 4min, 8min, 16min
    - Max 5 attempts
    - Increment `syncAttempts` on each retry
    - Log retry attempts
    - Alert user after 5 failed attempts
    - Option to manually retry

---

## Sprint Metrics

**Total Tasks**: 28  
**Estimated Effort**: 76 hours  
**Average per Task**: ~2.7 hours

**By Feature Area**:

- Data Sync Infrastructure: 5 tasks (16 hours)
- Sync Logic: 6 tasks (18 hours)
- UI Components: 6 tasks (14 hours)
- Network Status: 6 tasks (16 hours)
- Offline Checkout: 5 tasks (14 hours)

---

## Definition of Done

- [ ] All tasks completed and tested
- [ ] IndexedDB schema created and tested
- [ ] Sync manager functional
- [ ] Conflict resolution working correctly
- [ ] Network status detection accurate
- [ ] Offline checkout works
- [ ] Auto-sync on reconnect works
- [ ] Manual sync functional
- [ ] Code reviewed
- [ ] Unit tests for sync logic
- [ ] E2E tests for offline scenarios
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] User acceptance testing completed

---

## Risks & Mitigation

**Risk**: IndexedDB browser compatibility issues  
**Mitigation**: Polyfills, fallback to localStorage, browser testing

**Risk**: Sync conflicts causing data loss  
**Mitigation**: Thorough testing, conflict logging, manual resolution UI

**Risk**: Network detection false positives  
**Mitigation**: Multiple ping attempts, timeout handling, user override

**Risk**: Large data sets causing performance issues  
**Mitigation**: Pagination, lazy loading, data cleanup

**Risk**: Offline orders not syncing  
**Mitigation**: Persistent queue, retry logic, manual sync option

---

## Testing Scenarios

1. **Offline Checkout**
   - Go offline
   - Complete checkout
   - Verify order in queue
   - Go online
   - Verify order syncs

2. **Conflict Resolution**
   - Modify product offline
   - Modify same product on server
   - Sync
   - Verify server data wins

3. **Network Status**
   - Disconnect network
   - Verify red indicator
   - Reconnect
   - Verify green indicator
   - Simulate slow connection
   - Verify yellow indicator

4. **Manual Sync**
   - Click sync button
   - Verify sync occurs
   - Click again immediately
   - Verify disabled until interval

5. **Failed Sync Retry**
   - Queue order
   - Simulate server error
   - Verify retry with backoff
   - Verify alert after 5 attempts

---

## Notes

- This is the most complex sprint - allocate extra time
- IndexedDB can be tricky - test thoroughly across browsers
- Network detection is not 100% reliable - plan for edge cases
- Offline functionality is critical for field operations
- Consider adding sync statistics dashboard for admins
- Document sync behavior clearly for users
