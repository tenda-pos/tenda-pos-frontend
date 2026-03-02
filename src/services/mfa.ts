import { apiService } from './api'

export interface MfaSetupResponse {
  qrCode: string
  secret: string
}

export interface MfaVerifyResponse {
  backupCodes: string[]
}

class MfaService {
  async isEnabled(): Promise<boolean> {
    // TODO: Implement MFA status check
    return false
  }

  async setup(): Promise<MfaSetupResponse> {
    // TODO: Implement MFA setup
    const response = await apiService.post<MfaSetupResponse>('/auth/mfa/setup')
    return response
  }

  async verifyAndEnable(token: string): Promise<MfaVerifyResponse> {
    // TODO: Implement MFA verification
    const response = await apiService.post<MfaVerifyResponse>('/auth/mfa/verify', { token })
    return response
  }

  async disable(): Promise<void> {
    // TODO: Implement MFA disable
    await apiService.post('/auth/mfa/disable')
  }
}

export const mfaService = new MfaService()
