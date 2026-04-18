import { z } from "zod";

export const OrderItemSchema = z.object({
  productId: z.string().uuid(),
  productName: z.string(),
  quantity: z.number().min(1),
  unitPrice: z.number().min(0),
  totalPrice: z.number().min(0),
  bulkPriceApplied: z.boolean().optional(),
  vatPercentage: z.number().min(0).optional(),
  vatAmount: z.number().min(0).optional(),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;

export const OrderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "REFUNDED",
]);

export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const PaymentMethodSchema = z.enum(["CASH", "BANK_TRANSFER"]);

export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

// Export PaymentMethod as enum for runtime use
export const PaymentMethod = {
  CASH: "CASH" as const,
  BANK_TRANSFER: "BANK_TRANSFER" as const,
} as const;

// Export OrderStatus as enum for runtime use
export const OrderStatus = {
  PENDING: "PENDING" as const,
  CONFIRMED: "CONFIRMED" as const,
  COMPLETED: "COMPLETED" as const,
  CANCELLED: "CANCELLED" as const,
  REFUNDED: "REFUNDED" as const,
} as const;

export type OrderStatusEnum = (typeof OrderStatus)[keyof typeof OrderStatus];

export const OrderSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string().optional(),
  marketerId: z.string().optional(),
  marketerName: z.string().optional(),
  customerEmail: z.string().email().optional(),
  customerName: z.string().optional(),
  customerFirstName: z.string().optional(),
  customerLastName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerTin: z.string().optional(),
  customerNumber: z.string().optional(),
  items: z.array(OrderItemSchema),
  subtotal: z.number().min(0),
  tax: z.number().min(0),
  vatAmount: z.number().min(0).optional(),
  vatBreakdown: z.any().optional(),
  totalAmount: z.number().min(0),
  paymentMethod: PaymentMethodSchema,
  status: OrderStatusSchema,
  ipAddress: z.string().ip(),
  userAgent: z.string(),
  deviceId: z.string(),
  idempotencyKey: z.string(),
  syncedAt: z.date().optional(),
  syncStatus: z.enum(["PENDING", "SYNCED", "FAILED"]).default("PENDING"),
  reconciliationStatus: z
    .enum(["PENDING", "RECONCILED", "DISCREPANCY"])
    .default("PENDING"),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Order = z.infer<typeof OrderSchema>;

export const CreateOrderDtoSchema = z.object({
  customerId: z.string().optional(),
  marketerId: z.string().optional(),
  customerEmail: z.string().email().optional(),
  customerName: z.string().optional(),
  customerFirstName: z.string().optional(),
  customerLastName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerTin: z.string().optional(),
  paymentMethod: PaymentMethodSchema.default("CASH"),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().min(1),
      unitPrice: z.number().min(0).optional(),
    }),
  ),
  idempotencyKey: z.string(),
});

export type CreateOrderDto = z.infer<typeof CreateOrderDtoSchema>;

export const OrderQueryDtoSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  status: OrderStatusSchema.optional(),
  customerId: z.string().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  sortBy: z.enum(["createdAt", "totalAmount", "status"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type OrderQueryDto = z.infer<typeof OrderQueryDtoSchema>;
