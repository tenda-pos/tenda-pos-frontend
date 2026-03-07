import apiService from './api'

export interface BankDetails {
  bankName: string
  accountName: string
  accountNumber: string
  swiftCode?: string
  routingNumber?: string
  additionalInfo?: string
}

export interface PaymentSettings {
  enabledMethods: PaymentMethod[]
  bankDetails?: BankDetails
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
}

class PaymentService {
  private settings: PaymentSettings | null = null;
  private publicSettings: PaymentSettings | null = null;

  async getSettings(): Promise<PaymentSettings> {
    if (this.settings) {
      return this.settings;
    }

    try {
      const response =
        await apiService.get<PaymentSettings>("/payment/settings");
      this.settings = response;
      return response;
    } catch {
      const fallbackSettings: PaymentSettings = {
        enabledMethods: [PaymentMethod.CASH],
      };

      this.settings = fallbackSettings;
      console.warn(
        "Payment settings not available, using defaults (CASH only)",
      );
      // Return and cache defaults to prevent repeated failing requests
      return fallbackSettings;
    }
  }

  async getPublicSettings(): Promise<PaymentSettings> {
    if (this.publicSettings) {
      return this.publicSettings;
    }

    try {
      const response = await apiService.get<PaymentSettings>(
        "/storefront/payment-options",
      );
      this.publicSettings = response;
      return response;
    } catch {
      const fallbackSettings: PaymentSettings = {
        enabledMethods: [PaymentMethod.CASH],
      };

      this.publicSettings = fallbackSettings;
      console.warn(
        "Public payment options unavailable, using defaults (CASH only)",
      );
      return fallbackSettings;
    }
  }

  async updateSettings(settings: PaymentSettings): Promise<PaymentSettings> {
    try {
      const response = await apiService.put<PaymentSettings>(
        "/payment/settings",
        settings,
      );
      this.settings = response;
      return response;
    } catch (error) {
      console.error("Failed to update payment settings:", error);
      throw error;
    }
  }

  async getEnabledPaymentMethods(): Promise<PaymentMethod[]> {
    const settings = await this.getSettings();
    return settings.enabledMethods;
  }

  async isPaymentMethodEnabled(method: PaymentMethod): Promise<boolean> {
    const enabledMethods = await this.getEnabledPaymentMethods();
    return enabledMethods.includes(method);
  }

  async getBankDetails(): Promise<BankDetails | undefined> {
    const settings = await this.getSettings();
    return settings.bankDetails;
  }

  async getEnabledStorefrontPaymentMethods(): Promise<PaymentMethod[]> {
    const settings = await this.getPublicSettings();
    return settings.enabledMethods;
  }

  async getStorefrontBankDetails(): Promise<BankDetails | undefined> {
    const settings = await this.getPublicSettings();
    return settings.bankDetails;
  }

  // Helper method to get display name for payment method
  getPaymentMethodName(method: PaymentMethod): string {
    const names = {
      [PaymentMethod.CASH]: "Cash",
      [PaymentMethod.BANK_TRANSFER]: "Bank Transfer",
    };
    return names[method] || method;
  }

  // Helper method to get icon for payment method
  getPaymentMethodIcon(method: PaymentMethod): string {
    const icons = {
      [PaymentMethod.CASH]: "ti ti-cash",
      [PaymentMethod.BANK_TRANSFER]: "ti ti-building-bank",
    };
    return icons[method] || "ti ti-circle";
  }
}

export const paymentService = new PaymentService()
export default paymentService
