import { z } from 'zod';

export enum QuantityType {
  UNIT = "UNIT",
  BOX = "BOX",
}

export const QuantityTypeLabels: Record<
  QuantityType,
  { singular: string; plural: string }
> = {
  [QuantityType.UNIT]: { singular: "Unit", plural: "Units" },
  [QuantityType.BOX]: { singular: "Box", plural: "Boxes" },
};

export const BulkPriceSchema = z.object({
  quantity: z.number().min(1),
  price: z.number().min(0),
  validFrom: z.date().optional(),
  validTo: z.date().optional(),
});

export type BulkPrice = z.infer<typeof BulkPriceSchema>;

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.number().min(0),
  image: z.string().url().optional(),
  isActive: z.boolean(),
  stockQuantity: z.number().min(0),
  unitStockQuantity: z.number().min(0).default(0),
  boxStockQuantity: z.number().min(0).default(0),
  lowStockThreshold: z.number().min(0),
  quantityType: z.nativeEnum(QuantityType).default(QuantityType.UNIT),
  bulkPrices: z.array(BulkPriceSchema),
  createdBy: z.string().uuid(),
  updatedBy: z.string().uuid(),
  version: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Product = z.infer<typeof ProductSchema>;

export const CreateProductDtoSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.number().min(0),
  image: z.string().url().optional(),
  stockQuantity: z.number().min(0),
  unitStockQuantity: z.number().min(0).default(0),
  boxStockQuantity: z.number().min(0).default(0),
  lowStockThreshold: z.number().min(0),
  quantityType: z.nativeEnum(QuantityType).default(QuantityType.UNIT),
  isActive: z.boolean().default(true),
  bulkPrices: z.array(BulkPriceSchema).optional(),
});

export type CreateProductDto = z.infer<typeof CreateProductDtoSchema>;

export const UpdateProductDtoSchema = CreateProductDtoSchema.partial().extend({
  version: z.number(),
});

export type UpdateProductDto = z.infer<typeof UpdateProductDtoSchema>;

export const ProductQueryDtoSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  search: z.string().optional(),
  category: z.string().optional(),
  isActive: z.boolean().optional(),
  sortBy: z.enum(['name', 'price', 'createdAt', 'stockQuantity']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type ProductQueryDto = z.infer<typeof ProductQueryDtoSchema>;
