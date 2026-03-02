import { apiService } from './api'

export interface Currency {
  code: string
  symbol: string
  name: string
}

export interface CurrencySettings {
  activeCurrency: string
}

// List of all supported currencies
export const SUPPORTED_CURRENCIES: Currency[] = [
  // Major Currencies
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },

  // Americas
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'ARS', symbol: '$', name: 'Argentine Peso' },
  { code: 'CLP', symbol: '$', name: 'Chilean Peso' },
  { code: 'COP', symbol: '$', name: 'Colombian Peso' },
  { code: 'PEN', symbol: 'S/', name: 'Peruvian Sol' },
  { code: 'UYU', symbol: '$U', name: 'Uruguayan Peso' },
  { code: 'VEF', symbol: 'Bs', name: 'Venezuelan Bolívar' },

  // Europe
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona' },
  { code: 'DKK', symbol: 'kr', name: 'Danish Krone' },
  { code: 'PLN', symbol: 'zł', name: 'Polish Zloty' },
  { code: 'CZK', symbol: 'Kč', name: 'Czech Koruna' },
  { code: 'HUF', symbol: 'Ft', name: 'Hungarian Forint' },
  { code: 'RON', symbol: 'lei', name: 'Romanian Leu' },
  { code: 'BGN', symbol: 'лв', name: 'Bulgarian Lev' },
  { code: 'HRK', symbol: 'kn', name: 'Croatian Kuna' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
  { code: 'UAH', symbol: '₴', name: 'Ukrainian Hryvnia' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
  { code: 'ISK', symbol: 'kr', name: 'Icelandic Krona' },

  // Middle East & Africa
  { code: 'ILS', symbol: '₪', name: 'Israeli New Shekel' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'QAR', symbol: '﷼', name: 'Qatari Riyal' },
  { code: 'KWD', symbol: 'د.ك', name: 'Kuwaiti Dinar' },
  { code: 'BHD', symbol: 'د.ب', name: 'Bahraini Dinar' },
  { code: 'OMR', symbol: 'ر.ع.', name: 'Omani Rial' },
  { code: 'JOD', symbol: 'د.ا', name: 'Jordanian Dinar' },
  { code: 'LBP', symbol: 'ل.ل', name: 'Lebanese Pound' },
  { code: 'EGP', symbol: 'ج.م', name: 'Egyptian Pound' },
  { code: 'MAD', symbol: 'د.م.', name: 'Moroccan Dirham' },
  { code: 'TND', symbol: 'د.ت', name: 'Tunisian Dinar' },
  { code: 'DZD', symbol: 'د.ج', name: 'Algerian Dinar' },
  { code: 'LYD', symbol: 'ل.د', name: 'Libyan Dinar' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'GHS', symbol: '₵', name: 'Ghanaian Cedi' },
  { code: 'XAF', symbol: 'FCFA', name: 'CFA Franc BEAC' },
  { code: 'XOF', symbol: 'CFA', name: 'CFA Franc BCEAO' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
  { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling' },
  { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling' },
  { code: 'RWF', symbol: 'RFw', name: 'Rwandan Franc' },
  { code: 'BIF', symbol: 'FBu', name: 'Burundian Franc' },
  { code: 'ETB', symbol: 'Br', name: 'Ethiopian Birr' },
  { code: 'MUR', symbol: '₨', name: 'Mauritian Rupee' },
  { code: 'MGA', symbol: 'Ar', name: 'Malagasy Ariary' },
  { code: 'ZMW', symbol: 'ZK', name: 'Zambian Kwacha' },
  { code: 'BWP', symbol: 'P', name: 'Botswana Pula' },
  { code: 'NAD', symbol: '$', name: 'Namibian Dollar' },
  { code: 'SZL', symbol: 'E', name: 'Swazi Lilangeni' },
  { code: 'LSL', symbol: 'L', name: 'Lesotho Loti' },
  { code: 'AOA', symbol: 'Kz', name: 'Angolan Kwanza' },
  { code: 'MZN', symbol: 'MT', name: 'Mozambican Metical' },

  // Asia Pacific
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso' },
  { code: 'LKR', symbol: 'රු', name: 'Sri Lankan Rupee' },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
  { code: 'NPR', symbol: '₨', name: 'Nepalese Rupee' },
  { code: 'MMK', symbol: 'K', name: 'Myanmar Kyat' },
  { code: 'KHR', symbol: '៛', name: 'Cambodian Riel' },
  { code: 'LAK', symbol: '₭', name: 'Lao Kip' },
  { code: 'MNT', symbol: '₮', name: 'Mongolian Tugrik' },
  { code: 'AFN', symbol: '؋', name: 'Afghan Afghani' },
  { code: 'BND', symbol: 'B$', name: 'Brunei Dollar' },
  { code: 'FJD', symbol: 'FJ$', name: 'Fijian Dollar' },
  { code: 'PGK', symbol: 'K', name: 'Papua New Guinean Kina' },
  { code: 'WST', symbol: 'WS$', name: 'Samoan Tala' },
  { code: 'VUV', symbol: 'VT', name: 'Vanuatu Vatu' },
  { code: 'SBD', symbol: 'SI$', name: 'Solomon Islands Dollar' },
  { code: 'TOP', symbol: 'T$', name: 'Tongan Paʻanga' },
  { code: 'NRF', symbol: '$', name: 'Nauru Dollar' },
  { code: 'KID', symbol: '$', name: 'Kiribati Dollar' },
  { code: 'TVD', symbol: '$', name: 'Tuvaluan Dollar' },

  // Caribbean
  { code: 'JMD', symbol: 'J$', name: 'Jamaican Dollar' },
  { code: 'TTD', symbol: 'TT$', name: 'Trinidad and Tobago Dollar' },
  { code: 'BBD', symbol: 'Bds$', name: 'Barbadian Dollar' },
  { code: 'XCD', symbol: 'EC$', name: 'East Caribbean Dollar' },
  { code: 'BSD', symbol: 'B$', name: 'Bahamian Dollar' },
  { code: 'BZD', symbol: 'BZ$', name: 'Belize Dollar' },
  { code: 'GTQ', symbol: 'Q', name: 'Guatemalan Quetzal' },
  { code: 'HNL', symbol: 'L', name: 'Honduran Lempira' },
  { code: 'NIO', symbol: 'C$', name: 'Nicaraguan Córdoba' },
  { code: 'CRC', symbol: '₡', name: 'Costa Rican Colón' },
  { code: 'PAB', symbol: 'B/.', name: 'Panamanian Balboa' },
  { code: 'DOP', symbol: 'RD$', name: 'Dominican Peso' },
  { code: 'HTG', symbol: 'G', name: 'Haitian Gourde' },
  { code: 'XPF', symbol: 'CFP', name: 'CFP Franc' },

  // Other
  { code: 'BTC', symbol: '₿', name: 'Bitcoin' },
  { code: 'ETH', symbol: 'Ξ', name: 'Ethereum' },
]

class CurrencyService {
  private settings: CurrencySettings | null = null
  private supportedCurrencies: Currency[] | null = null
  private readonly listeners: ((settings: CurrencySettings) => void)[] = []

  async getSettings(): Promise<CurrencySettings> {
    if (this.settings) {
      return this.settings
    }

    try {
      const response = await apiService.get<CurrencySettings>('/currency/settings')
      this.settings = response
      return response
    } catch (error) {
      console.error('Failed to fetch currency settings:', error)
      throw error
    }
  }

  async updateSettings(settings: CurrencySettings): Promise<CurrencySettings> {
    try {
      const response = await apiService.put<CurrencySettings>('/currency/settings', settings)
      this.settings = response

      // Notify all listeners
      this.listeners.forEach((listener) => listener(this.settings!))

      return this.settings
    } catch (error) {
      console.error('Failed to update currency settings:', error)
      throw error
    }
  }

  async getActiveCurrency(): Promise<Currency> {
    const settings = await this.getSettings()
    const currencies = await this.getSupportedCurrencies()

    const currency =
      currencies.find((c) => c.code === settings.activeCurrency) ||
      currencies.find((c) => c.code === 'USD') ||
      currencies[0]

    return currency
  }

  async getSupportedCurrencies(): Promise<Currency[]> {
    if (this.supportedCurrencies) {
      return this.supportedCurrencies
    }

    try {
      const response = await apiService.get<Currency[]>('/currency/supported')
      this.supportedCurrencies = response
      return this.supportedCurrencies
    } catch (error) {
      console.error('Failed to fetch supported currencies:', error)
      // Return all supported currencies as fallback
      return SUPPORTED_CURRENCIES
    }
  }

  // Subscribe to currency settings changes
  subscribe(listener: (settings: CurrencySettings) => void) {
    this.listeners.push(listener)

    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  // Format amount with currency symbol
  formatCurrency(amount: number, currency?: Currency): string {
    if (!currency) {
      // Get active currency asynchronously and format
      this.getActiveCurrency().then(() => {
        // Currency loaded, format could be updated if needed
      })
      return `${amount.toFixed(2)}`
    }

    // Use Intl.NumberFormat for proper formatting
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency.code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    } catch {
      // Fallback to simple symbol formatting
      return `${currency.symbol}${amount.toFixed(2)}`
    }
  }

  // Get currency symbol only
  getCurrencySymbol(currency?: Currency): string {
    if (!currency) {
      return '$' // Default to USD
    }
    return currency.symbol
  }

  // Clear cache (useful for testing or forced refresh)
  clearCache() {
    this.settings = null
    this.supportedCurrencies = null
  }
}

export const currencyService = new CurrencyService()
