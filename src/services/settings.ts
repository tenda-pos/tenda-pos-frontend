import { apiService } from './api'

export interface BusinessSettings {
  name: string;
  address?: string;
  logoUrl?: string | null;
  phone?: string;
  email?: string;
  taxId?: string;
  receiptFooter?: string;
  vatPercentage: number;
  receiptPaperSize?: string;
  markupCalculationMode?: string;
}

export interface UpdateBusinessSettingsDto {
  name?: string;
  address?: string;
  logoUrl?: string | null;
  phone?: string;
  email?: string;
  taxId?: string;
  receiptFooter?: string;
  vatPercentage?: number;
  receiptPaperSize?: string;
  markupCalculationMode?: string;
}

export class SettingsService {
  async getBusinessSettings(): Promise<BusinessSettings> {
    return apiService.get('/settings/business')
  }

  async updateBusinessSettings(data: UpdateBusinessSettingsDto): Promise<BusinessSettings> {
    return apiService.post('/settings/business', data)
  }

  async uploadBusinessLogo(file: File): Promise<{ url: string; thumbnailUrl: string }> {
    const formData = new FormData()
    formData.append('file', file)
    return apiService.post('/settings/business/upload-logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

export const settingsService = new SettingsService()
