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
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  costPrice?: number;
  markupType?: "percentage" | "fixed";
  markupValue?: number;
  categoryId?: string | null;
  categoryIds?: string[];
  isActive?: boolean;
  trackStock?: boolean;
  stockQuantity?: number;
  unitStockQuantity?: number;
  boxStockQuantity?: number;
  lowStockThreshold?: number;
  vatPercentage?: number;
  vatExempt?: boolean;
  vatRateType?: "STANDARD" | "REDUCED" | "ZERO_RATED" | "EXEMPT";
  images?: ProductImage[];
  quantityType?: "UNIT" | "BOX";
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
  updated?: number;
  failed: number;
  errors: CsvValidationError[];
  warnings: string[];
}

export class ProductsService {
  // --- Categories ---
  async getCategories(): Promise<Category[]> {
    return apiService.get("/categories");
  }

  async getCategory(id: string): Promise<Category> {
    return apiService.get(`/categories/${id}`);
  }

  async getCategoryProducts(id: string): Promise<CategoryWithProducts> {
    return apiService.get(`/categories/${id}/products`);
  }

  async createCategory(data: Partial<Category>): Promise<Category> {
    return apiService.post("/categories", data);
  }

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    return apiService.patch(`/categories/${id}`, data);
  }

  async deleteCategory(id: string): Promise<void> {
    return apiService.delete(`/categories/${id}`);
  }

  // --- Products ---
  async getProducts(query?: ProductQueryDto): Promise<PaginatedProducts> {
    return apiService.get("/products", { params: query });
  }

  async getProduct(id: string): Promise<Product> {
    return apiService.get(`/products/${id}`);
  }

  async getProductByBarcode(barcode: string): Promise<Product> {
    return apiService.get(`/products/barcode/${barcode}`);
  }

  async createProduct(data: CreateProductDto): Promise<Product> {
    return apiService.post("/products", data);
  }

  async updateProduct(id: string, data: UpdateProductDto): Promise<Product> {
    return apiService.patch(`/products/${id}`, data);
  }

  async deleteProduct(id: string): Promise<void> {
    return apiService.delete(`/products/${id}`);
  }

  async getLowStock(limit: number = 100): Promise<Product[]> {
    return apiService.get("/products/low-stock", { params: { limit } });
  }

  async updateStock(
    id: string,
    data: { quantity: number; reason: string; reference?: string },
  ): Promise<Product> {
    const quantity = Math.abs(data.quantity);
    const endpoint = data.quantity >= 0 ? "add" : "subtract";

    return apiService.post(`/products/${id}/stock/${endpoint}`, { quantity });
  }

  // --- CSV Import ---
  async previewCsv(csvContent: string): Promise<CsvPreviewData> {
    return apiService.post("/products/import-csv/preview", { csvContent });
  }

  async importCsv(payload: {
    csvContent: string;
    fieldMapping: CsvFieldMapping[];
  }): Promise<CsvImportResult> {
    return apiService.post("/products/import-csv", payload);
  }

  downloadSampleCsv(): void {
    const link = document.createElement("a");
    link.href = `${apiService.getBaseUrl()}/products/import-csv/sample`;
    link.setAttribute("download", "sample-products.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async downloadExportCsv(query?: ProductQueryDto): Promise<void> {
    const params = new URLSearchParams();

    if (query?.search) params.set("search", query.search);
    if (query?.categoryId) params.set("categoryId", query.categoryId);
    if (query?.isActive !== undefined)
      params.set("isActive", String(query.isActive));

    const queryString = params.toString();
    const response = await fetch(
      `${apiService.getBaseUrl()}/products/export-csv${queryString ? `?${queryString}` : ""}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to export products");
    }

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "products-export.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  }

  // Bulk Actions
  async bulkAdjustStock(payload: {
    productIds: string[];
    mode: "ADJUST" | "RESET";
    unitAdjustment?: number;
    boxAdjustment?: number;
    resetUnit?: boolean;
    resetBox?: boolean;
    reason?: string;
  }): Promise<BulkActionResult> {
    return apiService.post("/products/bulk/adjust-stock", payload);
  }

  async bulkUpdateImage(payload: {
    productIds: string[];
    image: {
      url: string;
      filename: string;
      mimeType: string;
      size: number;
      width?: number;
      height?: number;
    };
  }): Promise<BulkActionResult> {
    return apiService.post("/products/bulk/update-image", payload);
  }

  async bulkAdjustPrice(payload: {
    productIds: string[];
    adjustmentType: "fixed" | "percentage";
    adjustmentValue: number;
    operation: "increase" | "decrease";
  }): Promise<BulkActionResult> {
    return apiService.post("/products/bulk/adjust-price", payload);
  }

  async bulkDelete(payload: {
    productIds: string[];
  }): Promise<BulkActionResult> {
    return apiService.post("/products/bulk/delete", payload);
  }

  async bulkChangeCategory(payload: {
    productIds: string[];
    categoryId: string | null;
  }): Promise<BulkActionResult> {
    return apiService.post("/products/bulk/change-category", payload);
  }
}

export interface BulkActionResult {
  success: number;
  failed: number;
  errors: Array<{
    productId: string;
    productName: string;
    error: string;
  }>;
}

export const productsService = new ProductsService()
