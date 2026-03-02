import { apiService } from './api'
import type {
  Category,
  Product,
  ProductImage,
  PaginatedProducts,
  ProductQueryDto,
  CategoryWithProducts,
} from '@/types/product'

// Re-export commonly used types for convenience
export type {
  Category,
  Product,
  ProductImage,
  PaginatedProducts,
  ProductQueryDto,
  CategoryWithProducts,
} from '@/types/product'

export interface CreateProductDto {
  name: string
  description?: string
  sku?: string
  barcode?: string
  price: number
  costPrice?: number
  markupType?: 'percentage' | 'fixed'
  markupValue?: number
  categoryId?: string | null
  categoryIds?: string[]
  isActive?: boolean
  trackStock?: boolean
  stockQuantity?: number
  lowStockThreshold?: number
  vatPercentage?: number
  images?: ProductImage[]
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}

export interface CsvFieldMapping {
  csvField: string
  productField: string | null
}

export interface CsvPreviewData {
  headers: string[]
  rows: Record<string, string>[]
  firstRow: Record<string, string>
  totalRows: number
  suggestedMapping: CsvFieldMapping[]
}

export interface CsvValidationError {
  row: number
  field: string
  value: string
  message: string
}

export interface CsvImportResult {
  created: number;
  updated: number;
  failed: number;
  errors: CsvValidationError[];
  warnings: string[];
}

export class ProductsService {
  // --- Categories ---
  async getCategories(): Promise<Category[]> {
    return apiService.get('/categories')
  }

  async getCategory(id: string): Promise<Category> {
    return apiService.get(`/categories/${id}`)
  }

  async getCategoryProducts(id: string): Promise<CategoryWithProducts> {
    return apiService.get(`/categories/${id}/products`)
  }

  async createCategory(data: Partial<Category>): Promise<Category> {
    return apiService.post('/categories', data)
  }

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    return apiService.patch(`/categories/${id}`, data)
  }

  async deleteCategory(id: string): Promise<void> {
    return apiService.delete(`/categories/${id}`)
  }

  // --- Products ---
  async getProducts(query?: ProductQueryDto): Promise<PaginatedProducts> {
    return apiService.get('/products', { params: query })
  }

  async getProduct(id: string): Promise<Product> {
    return apiService.get(`/products/${id}`)
  }

  async getProductByBarcode(barcode: string): Promise<Product> {
    return apiService.get(`/products/barcode/${barcode}`)
  }

  async createProduct(data: CreateProductDto): Promise<Product> {
    return apiService.post('/products', data)
  }

  async updateProduct(id: string, data: UpdateProductDto): Promise<Product> {
    return apiService.patch(`/products/${id}`, data)
  }

  async deleteProduct(id: string): Promise<void> {
    return apiService.delete(`/products/${id}`)
  }

  async getLowStock(limit: number = 100): Promise<Product[]> {
    return apiService.get('/products/low-stock', { params: { limit } })
  }

  async updateStock(
    id: string,
    data: { quantity: number; reason: string; reference?: string },
  ): Promise<Product> {
    const quantity = Math.abs(data.quantity)
    const endpoint = data.quantity >= 0 ? 'add' : 'subtract'

    return apiService.post(`/products/${id}/stock/${endpoint}`, { quantity })
  }

  // --- CSV Import ---
  async previewCsv(csvContent: string): Promise<CsvPreviewData> {
    return apiService.post('/products/import-csv/preview', { csvContent })
  }

  async importCsv(payload: {
    csvContent: string
    fieldMapping: CsvFieldMapping[]
  }): Promise<CsvImportResult> {
    return apiService.post('/products/import-csv', payload)
  }

  downloadSampleCsv(): void {
    const link = document.createElement('a')
    link.href = `${apiService.getBaseUrl()}/products/import-csv/sample`
    link.setAttribute('download', 'sample-products.csv')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
}

export const productsService = new ProductsService()
