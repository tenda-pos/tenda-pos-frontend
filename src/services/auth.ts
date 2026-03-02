import { apiService } from './api';
import type {
  LoginCredentials,
  LoginWithPinCredentials,
  AuthResponse,
  AuthUser,
} from '@/types/auth.types'
import type {
  CreateUserDto,
  EnablePinDto,
  ChangePinDto,
  ResetPasswordRequestDto,
  ResetPasswordConfirmDto,
} from '@/types/user.types'

export class AuthService {
  // Login with email and password
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiService.post('/auth/login', credentials)
  }

  // Login with PIN (for cashiers)
  async loginWithPin(credentials: LoginWithPinCredentials): Promise<AuthResponse> {
    return apiService.post('/auth/login/pin', credentials)
  }

  // Register new user (admin only)
  async register(userData: CreateUserDto): Promise<AuthResponse> {
    return apiService.post('/auth/register', userData)
  }

  // Refresh access token
  async refreshToken(): Promise<{ accessToken: string }> {
    const { tokenStorage } = await import('./storage')
    const refreshToken = tokenStorage.getRefreshToken()
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }
    return apiService.post('/auth/refresh', { refreshToken })
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout')
    } finally {
      // Clear tokens locally
      const { tokenStorage } = await import('./storage')
      tokenStorage.clearTokens()
    }
  }

  // Get current user profile
  async getCurrentUser(): Promise<AuthUser> {
    return apiService.get('/auth/me')
  }

  // Setup MFA - generates secret, QR code, and backup codes
  async setupMfa(): Promise<{ secret: string; qrCode: string; backupCodes: string[] }> {
    return apiService.post('/auth/mfa/setup')
  }

  // Verify MFA token
  async verifyMfaToken(token: string): Promise<{ valid: boolean }> {
    return apiService.post('/auth/mfa/verify', { token })
  }

  // Enable MFA after verification
  async enableMfa(token: string): Promise<void> {
    return apiService.post('/auth/mfa/enable', { token })
  }

  // Disable MFA
  async disableMfa(): Promise<void> {
    return apiService.post('/auth/mfa/disable')
  }

  // Enable PIN for user
  async enablePin(pinData: EnablePinDto): Promise<void> {
    return apiService.post('/auth/pin/enable', pinData)
  }

  // Disable PIN for user
  async disablePin(password: string): Promise<void> {
    return apiService.post('/auth/pin/disable', { password })
  }

  // Change PIN for user
  async changePin(pinData: ChangePinDto): Promise<void> {
    return apiService.post('/auth/pin/change', pinData)
  }

  // Request password reset
  async requestPasswordReset(data: ResetPasswordRequestDto): Promise<void> {
    return apiService.post('/auth/password/reset/request', data)
  }

  // Confirm password reset with token
  async confirmPasswordReset(data: ResetPasswordConfirmDto): Promise<void> {
    return apiService.post('/auth/password/reset/confirm', data)
  }
}

export const authService = new AuthService()
