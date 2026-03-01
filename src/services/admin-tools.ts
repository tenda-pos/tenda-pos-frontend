import { apiService } from './api'

export interface SampleDataStatus {
  hasSampleData: boolean
  batchId: string | null
  generatedAt: string | null
  counts: {
    categories: number
    products: number
    users: number
    discounts: number
  }
}

export interface ClearSampleDataResult {
  success: boolean
  message: string
  deleted: {
    categories: number
    products: number
    users: number
    discounts: number
  }
}

export class AdminToolsService {
  async getSampleDataStatus(): Promise<SampleDataStatus> {
    return apiService.get('/admin-tools/sample-data/status')
  }

  async clearSampleData(): Promise<ClearSampleDataResult> {
    return apiService.delete('/admin-tools/sample-data')
  }
}

export const adminToolsService = new AdminToolsService()
