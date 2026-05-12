import { apiService } from './api'

export interface BusinessSettings {
  name: string;
  address?: string;
  logoUrl?: string | null;
  defaultProductPlaceholderUrl?: string | null;
  phone?: string;
  email?: string;
  taxId?: string;
  receiptFooter?: string;
  vatPercentage: number;
  receiptPaperSize?: string;
  markupCalculationMode?: string;
  // Theme settings
  themeMode?: "light" | "dark" | "system";
  primaryColor?: string;
  accentColor?: string;
  // Receipt settings
  receiptDesign?: "modern" | "classic" | "minimal";
  receiptNumberPrefix?: string;
  allowBulkProductImageUpdate?: boolean;
}

export interface UpdateBusinessSettingsDto {
  name?: string;
  address?: string;
  logoUrl?: string | null;
  defaultProductPlaceholderUrl?: string | null;
  phone?: string;
  email?: string;
  taxId?: string;
  receiptFooter?: string;
  vatPercentage?: number;
  receiptPaperSize?: string;
  markupCalculationMode?: string;
  // Theme settings
  themeMode?: "light" | "dark" | "system";
  primaryColor?: string;
  accentColor?: string;
  // Receipt settings
  receiptDesign?: "modern" | "classic" | "minimal";
  receiptNumberPrefix?: string;
  allowBulkProductImageUpdate?: boolean;
}

export class SettingsService {
  async getBusinessSettings(): Promise<BusinessSettings> {
    return apiService.get("/settings/business");
  }

  async updateBusinessSettings(
    data: UpdateBusinessSettingsDto,
  ): Promise<BusinessSettings> {
    return apiService.post("/settings/business", data);
  }

  async uploadBusinessLogo(
    file: File,
  ): Promise<{ url: string; thumbnailUrl: string }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiService.post("/settings/business/upload-logo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  async uploadSingleImage(
    file: File,
  ): Promise<{ url: string; thumbnailUrl?: string }> {
    const formData = new FormData();
    formData.append("images", file);

    const response = await apiService.post<{
      success: boolean;
      images?: Array<{ url: string; thumbnailUrl?: string }>;
    }>("/uploads/images", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const firstImage = response.images?.[0];
    if (!response.success || !firstImage?.url) {
      throw new Error("Image upload failed");
    }

    return {
      url: firstImage.url,
      thumbnailUrl: firstImage.thumbnailUrl,
    };
  }

  async uploadBusinessPlaceholder(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiService.post("/settings/business/upload-placeholder", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }
}

export const settingsService = new SettingsService()
