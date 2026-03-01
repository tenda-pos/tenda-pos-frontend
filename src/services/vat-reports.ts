import api from './api'

export interface VatSummaryParams {
  startDate: string
  endDate: string
  groupBy?: 'day' | 'week' | 'month'
}

export interface VatByProductParams {
  startDate: string
  endDate: string
  limit?: number
  sortBy?: 'vatAmount' | 'sales' | 'quantity'
}

export interface VatByCustomerParams {
  startDate: string
  endDate: string
  limit?: number
  customerType?: 'all' | 'business' | 'individual'
}

export interface VatBreakdownItem {
  vatRateType: string
  vatPercentage: number
  subtotal: number
  vatAmount: number
  orderCount: number
}

export interface VatTimelineItem {
  date: string
  totalSales: number
  vatAmount: number
  orderCount: number
}

export interface VatSummaryResponse {
  period: {
    startDate: string
    endDate: string
  }
  summary: {
    totalSales: number
    totalVatCollected: number
    totalOrders: number
    averageVatPerOrder: number
  }
  byVatRate: VatBreakdownItem[]
  timeline: VatTimelineItem[]
}

export interface VatProductItem {
  productId: string
  productName: string
  sku: string
  vatPercentage: number
  vatRateType: string
  totalSales: number
  vatAmount: number
  quantitySold: number
  orderCount: number
}

export interface VatByProductResponse {
  period: {
    startDate: string
    endDate: string
  }
  products: VatProductItem[]
}

export interface VatCustomerItem {
  customerId: string
  customerName: string
  customerEmail: string
  isBusinessCustomer: boolean
  vatNumber?: string
  totalPurchases: number
  vatAmount: number
  orderCount: number
}

export interface VatByCustomerResponse {
  period: {
    startDate: string
    endDate: string
  }
  customers: VatCustomerItem[]
}

export const vatReportsService = {
  async getVatSummary(params: VatSummaryParams): Promise<VatSummaryResponse> {
    const response: any = await api.get('/reports/vat/summary', { params })
    return response.data
  },

  async getVatByProduct(params: VatByProductParams): Promise<VatByProductResponse> {
    const response: any = await api.get('/reports/vat/by-product', { params })
    return response.data
  },

  async getVatByCustomer(params: VatByCustomerParams): Promise<VatByCustomerResponse> {
    const response: any = await api.get('/reports/vat/by-customer', { params })
    return response.data
  },
}
