export interface Category {
  id: string
  name: string
  description?: string
  parentId?: string
  createdAt: string
  updatedAt: string
}

export interface ProductImage {
  id?: string
  url: string
  thumbnailUrl?: string
  filename: string
  mimeType: string
  size: number
  width?: number
  height?: number
  isPrimary?: boolean
  sortOrder?: number
  createdAt?: string
}

export interface BulkPrice {
  quantity: number
  price: number
  validFrom?: string
  validTo?: string
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  price: number;
  unitPrice?: number; // Price for individual units
  boxPrice?: number;  // Price for boxes
  costPrice?: number;
  markupType?: "percentage" | "fixed";
  markupValue?: number;
  categoryId?: string;
  category?: Category;
  categoryIds?: string[];
  categories?: Category[];
  images?: ProductImage[];
  bulkPrices?: BulkPrice[];
  isActive: boolean;
  trackStock: boolean;
  stockQuantity: number;
  unitStockQuantity: number;
  boxStockQuantity: number;
  lowStockThreshold: number;
  vatPercentage?: number;
  vatExempt?: boolean;
  vatRateType?: "STANDARD" | "REDUCED" | "ZERO_RATED" | "EXEMPT";
  quantityType?: "UNIT" | "BOX";
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  unitPrice?: number; // Price for individual units
  boxPrice?: number;  // Price for boxes
  costPrice?: number;
  markupType?: "percentage" | "fixed";
  markupValue?: number;
  categoryId?: string | null;
  isActive?: boolean;
  trackStock?: boolean;
  stockQuantity?: number;
  unitStockQuantity?: number;
  boxStockQuantity?: number;
  lowStockThreshold?: number;
  vatPercentage?: number;
  vatExempt?: boolean;
  vatRateType?: "STANDARD" | "REDUCED" | "ZERO_RATED" | "EXEMPT";
  quantityType?: "UNIT" | "BOX";
  images?: ProductImage[];
  bulkPrices?: BulkPrice[];
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}

export interface ProductQueryDto {
  search?: string
  categoryId?: string
  isActive?: boolean | string
  inStock?: boolean | string
  page?: number
  limit?: number
}

export interface PaginatedProducts {
  data: Product[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface CategoryWithProducts {
  categoryId: string
  categoryName: string
  productCount: number
  products: Pick<Product, 'id' | 'name' | 'sku' | 'price' | 'stockQuantity' | 'isActive'>[]
}
