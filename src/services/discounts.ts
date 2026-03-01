import { apiService } from './api'

export type DiscountType = 'PERCENTAGE' | 'FIXED'

export interface Discount {
  id: string
  name: string
  code: string
  type: DiscountType
  value: number
  active: boolean
  startsAt?: string
  endsAt?: string
  createdAt: string
  updatedAt: string
}

export interface CreateDiscountDto {
  name: string
  code: string
  type: DiscountType
  value: number
  startsAt?: string
  endsAt?: string
}

export class DiscountsService {
  async getDiscounts(): Promise<Discount[]> {
    return apiService.get('/discounts')
  }

  async createDiscount(data: CreateDiscountDto): Promise<Discount> {
    return apiService.post('/discounts', data)
  }

  async updateDiscount(
    id: string,
    data: Partial<CreateDiscountDto> & { active?: boolean },
  ): Promise<Discount> {
    return apiService.patch(`/discounts/${id}`, data)
  }

  async deleteDiscount(id: string): Promise<void> {
    return apiService.delete(`/discounts/${id}`)
  }

  async cleanupExpired(): Promise<{ deleted: number }> {
    return apiService.post('/discounts/cleanup-expired')
  }
}

export const discountsService = new DiscountsService()
