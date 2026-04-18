import { apiService } from "./api";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "REFUNDED";
export type PaymentMethod = "CASH" | "BANK_TRANSFER";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  bulkPriceApplied?: boolean;
  quantityTypeSnapshot?: "UNIT" | "BOX";
}

export interface CreateOrderResult {
  queued: boolean;
  order?: Order;
  queueId?: number;
}

export interface Order {
  id: string;
  customerId?: string;
  marketerId?: string;
  marketerName?: string;
  customerEmail?: string;
  customerName?: string;
  customerFirstName?: string;
  customerLastName?: string;
  customerPhone?: string;
  customerTin?: string;
  customerNumber?: string;
  fulfilledById?: string;
  fulfilledByName?: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  ipAddress?: string;
  userAgent?: string;
  deviceId?: string;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderQuery {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: "createdAt" | "totalAmount" | "status";
  sortOrder?: "asc" | "desc";
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  completedOrders: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  profitLossStatus: "PROFIT" | "LOSS" | "BREAK_EVEN";
  cancellationRate: number;
  refundRate: number;
  ordersByStatus: Record<OrderStatus, number>;
  topProducts: Array<{
    productId: string;
    productName: string;
    quantitySold: number;
    quantitySoldUnits?: number;
    quantitySoldBoxes?: number;
    revenue: number;
    cost: number;
    profit: number;
    markupPercentage: number;
  }>;
}

export interface CreateOrderDto {
  customerId?: string;
  marketerId?: string;
  customerEmail?: string;
  customerName?: string;
  customerFirstName?: string;
  customerLastName?: string;
  customerPhone?: string;
  customerTin?: string;
  paymentMethod?: PaymentMethod;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice?: number;
    quantityType?: "UNIT" | "BOX";
  }>;
  idempotencyKey: string;
}

export interface PaginatedOrders {
  data: Order[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export class OrdersService {
  async getOrders(params?: OrderQuery): Promise<PaginatedOrders> {
    return apiService.get("/orders", { params });
  }

  async getOrder(id: string): Promise<Order> {
    return apiService.get(`/orders/${id}`);
  }

  async createOrder(data: CreateOrderDto): Promise<Order> {
    return apiService.post("/orders", data);
  }

  async createOrderWithOfflineFallback(
    data: CreateOrderDto,
  ): Promise<CreateOrderResult> {
    const order = await this.createOrder(data);
    return { queued: false, order };
  }

  async syncQueuedOrders(): Promise<{ synced: number; failed: number }> {
    return { synced: 0, failed: 0 };
  }

  async confirmOrder(id: string): Promise<Order> {
    return apiService.post(`/orders/${id}/confirm`);
  }

  async completeOrder(id: string): Promise<Order> {
    return apiService.post(`/orders/${id}/complete`);
  }

  async cancelOrder(id: string): Promise<Order> {
    return apiService.post(`/orders/${id}/cancel`);
  }

  async refundOrder(id: string, reason?: string): Promise<Order> {
    return apiService.post(`/orders/${id}/refund`, { reason });
  }

  async getOrderStats(
    dateFrom?: string,
    dateTo?: string,
    userId?: string,
  ): Promise<OrderStats> {
    const params: Record<string, string> = {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (userId) params.userId = userId;
    return apiService.get("/orders/stats", { params });
  }
}

export const ordersService = new OrdersService();
