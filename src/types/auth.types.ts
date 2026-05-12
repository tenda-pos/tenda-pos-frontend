import { z } from "zod";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  customerNumber?: string;
  tinNumber?: string;
  vrn?: string;
  role: "ADMIN" | "CASHIER" | "SHOPPER" | "MARKETER";
  isActive: boolean;
  mfaEnabled: boolean;
  pinEnabled: boolean;
  marketerStatus?: "NONE" | "PENDING" | "APPROVED" | "REJECTED";
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  // MFA challenge fields (returned when MFA is required)
  requiresMfa?: boolean;
  tempToken?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  deviceFingerprint: string;
  rememberMe?: boolean;
}

export interface LoginWithPinCredentials {
  username: string;
  pin: string;
  deviceFingerprint: string;
}

export const MfaSetupDtoSchema = z.object({
  secret: z.string(),
  qrCode: z.string(),
  backupCodes: z.array(z.string()),
});

export type MfaSetupDto = z.infer<typeof MfaSetupDtoSchema>;

export const VerifyMfaDtoSchema = z.object({
  token: z.string().regex(/^\d{6}$/, "MFA token must be exactly 6 digits"),
});

export type VerifyMfaDto = z.infer<typeof VerifyMfaDtoSchema>;

export const ResetPasswordRequestDtoSchema = z.object({
  email: z.string().email(),
});

export type ResetPasswordRequestDto = z.infer<
  typeof ResetPasswordRequestDtoSchema
>;

export const ResetPasswordConfirmDtoSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(8).max(128),
});

export type ResetPasswordConfirmDto = z.infer<
  typeof ResetPasswordConfirmDtoSchema
>;
