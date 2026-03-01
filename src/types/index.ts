// Export all types
export * from './user.types';
export * from './product.types';
export * from './order.types';
export * from './auth.types';

// Common API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  correlationId?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors: string[];
  correlationId: string;
  timestamp: string;
  path: string;
}

// Sync status types
export interface SyncStatus {
  id: string;
  lastSyncAt: Date | null;
  wasSuccessful: boolean;
  pendingCount: number;
  errorMessage?: string;
  checksum?: string;
}

// Audit log types
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  changes?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
