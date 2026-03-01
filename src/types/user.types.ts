import { z } from 'zod';

export const UserRoleSchema = z.enum(['ADMIN', 'CASHIER', 'SHOPPER']);

export type UserRole = z.infer<typeof UserRoleSchema>;

export const PermissionSchema = z.enum([
  // User Management
  'USER_CREATE',
  'USER_READ',
  'USER_UPDATE',
  'USER_DELETE',
  // Product Management
  'PRODUCT_CREATE',
  'PRODUCT_READ',
  'PRODUCT_UPDATE',
  'PRODUCT_DELETE',
  'PRODUCT_IMPORT',
  // Order Management
  'ORDER_CREATE',
  'ORDER_READ',
  'ORDER_UPDATE',
  'ORDER_DELETE',
  // Stock Management
  'STOCK_UPDATE',
  'STOCK_READ',
  // Reports
  'REPORT_READ',
  // Settings
  'SETTINGS_UPDATE',
  'SETTINGS_READ',
]);

export type Permission = z.infer<typeof PermissionSchema>;

export const UserSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  email: z.string().email(),
  passwordHash: z.string().optional(),
  pinHash: z.string().optional(),
  role: UserRoleSchema,
  isActive: z.boolean(),
  mfaEnabled: z.boolean().optional(),
  mfaSecret: z.string().optional(),
  deviceIds: z.array(z.string()),
  lastLoginAt: z.date().optional(),
  loginAttempts: z.number().default(0),
  lockedUntil: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().optional(),
});

export type User = z.infer<typeof UserSchema>;

export const CreateUserDtoSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50).optional(),
  phone: z.string().min(5).max(20).optional().nullable(),
  password: z.string().min(8).max(128),
  role: UserRoleSchema,
})

export type CreateUserDto = z.infer<typeof CreateUserDtoSchema>;

export const LoginDtoSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string(),
  deviceFingerprint: z.string(),
});

export type LoginDto = z.infer<typeof LoginDtoSchema>;

export const EnablePinDtoSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
  password: z.string().min(8).max(128).optional(),
})

export type EnablePinDto = z.infer<typeof EnablePinDtoSchema>

export const ChangePinDtoSchema = z.object({
  currentPin: z.string().regex(/^\d{6}$/, 'Current PIN must be exactly 6 digits'),
  newPin: z.string().regex(/^\d{6}$/, 'New PIN must be exactly 6 digits'),
})

export type ChangePinDto = z.infer<typeof ChangePinDtoSchema>

export const LoginWithPinDtoSchema = z.object({
  username: z.string().min(3).max(50),
  pin: z.string().regex(/^\d{6}$/, "PIN must be exactly 6 digits"),
  deviceFingerprint: z.string(),
});

export type LoginWithPinDto = z.infer<typeof LoginWithPinDtoSchema>;

export const UserQueryDtoSchema = z.object({
  role: UserRoleSchema.optional(),
  isActive: z.boolean().optional(),
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

export type UserQueryDto = z.infer<typeof UserQueryDtoSchema>;

export const UpdateUserDtoSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional().nullable(),
  phone: z.string().min(5).max(20).optional().nullable(),
  email: z.string().email().optional(),
  password: z.string().min(8).max(128).optional(),
  role: UserRoleSchema.optional(),
  isActive: z.boolean().optional(),
  mfaEnabled: z.boolean().optional(),
})

export type UpdateUserDto = z.infer<typeof UpdateUserDtoSchema>;

// Export UserRole as enum for runtime use
export const UserRole = {
  ADMIN: 'ADMIN' as const,
  CASHIER: 'CASHIER' as const,
  SHOPPER: 'SHOPPER' as const,
} as const;

export type UserRoleEnum = typeof UserRole[keyof typeof UserRole];

// User response type without sensitive fields
export const UserResponseSchema = UserSchema.omit({
  passwordHash: true,
  pinHash: true,
  mfaSecret: true,
}).extend({
  pinEnabled: z.boolean(),
});

export type UserResponse = z.infer<typeof UserResponseSchema>;

export const ResetPasswordRequestDtoSchema = z.object({
  email: z.string().email(),
})

export type ResetPasswordRequestDto = z.infer<typeof ResetPasswordRequestDtoSchema>

export const ResetPasswordConfirmDtoSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(8).max(128),
})

export type ResetPasswordConfirmDto = z.infer<typeof ResetPasswordConfirmDtoSchema>
