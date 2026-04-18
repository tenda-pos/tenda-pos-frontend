import { apiService } from "./api";

export enum CommissionType {
  PERCENTAGE = "PERCENTAGE",
  FIXED = "FIXED",
  PERCENTAGE_AND_FIXED = "PERCENTAGE_AND_FIXED",
}

export interface CommissionConfig {
  marketerId: string;
  commissionType: CommissionType;
  percentageValue: number | null;
  fixedAmountValue: number | null;
  capAmount: number | null;
  isActive: boolean;
  isGlobalDefault: boolean;
}

export interface UpsertCommissionPayload {
  commissionType: CommissionType;
  percentageValue?: number;
  fixedAmountValue?: number;
  capAmount?: number;
  isActive?: boolean;
}

export interface CommissionHistoryItem {
  orderId: string;
  orderDate: string;
  orderTotal: number;
  commissionEarned: number;
  customerName: string | null;
}

export interface CommissionHistoryResponse {
  items: CommissionHistoryItem[];
  total: number;
}

export interface MarketerPerformance {
  totalOrders: number;
  totalRevenue: number;
  totalCommissionEarned: number;
  avgOrderValue: number;
  assignedCustomers: number;
}

export interface MarketerOrder {
  id: string;
  createdAt: string;
  totalAmount: number;
  commissionEarned: number;
  status: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  fulfilledById: string | null;
  fulfilledByName: string | null;
  placementAuditNote: string | null;
  paymentMethod: string;
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

export interface MarketerOrdersResponse {
  items: MarketerOrder[];
  total: number;
}

export interface MarketerSettings {
  approvalMode: "AUTOMATIC" | "MANUAL";
  commissionType?: "PERCENTAGE" | "FIXED" | "PERCENTAGE_AND_FIXED";
  commissionPercentage?: number;
  commissionFixedAmount?: number;
  commissionCapAmount?: number;
}

class MarketerService {
  async getSettings(): Promise<MarketerSettings> {
    const response = await apiService.get("/marketer/settings");
    return response as MarketerSettings;
  }

  async updateSettings(settings: MarketerSettings): Promise<MarketerSettings> {
    const response = await apiService.put("/marketer/settings", settings);
    return response as MarketerSettings;
  }

  async getCommissionConfig(marketerId: string): Promise<CommissionConfig> {
    if (!marketerId) {
      throw new Error("marketerId is required to fetch commission config");
    }
    const response = await apiService.get(`/marketer/${marketerId}/commission`);
    return response as CommissionConfig;
  }

  async setCommission(
    marketerId: string,
    payload: UpsertCommissionPayload,
  ): Promise<CommissionConfig> {
    const response = await apiService.put(
      `/marketer/${marketerId}/commission`,
      payload,
    );
    return response as CommissionConfig;
  }

  async deleteCommission(marketerId: string): Promise<void> {
    await apiService.delete(`/marketer/${marketerId}/commission`);
  }

  async getCommissionHistory(
    marketerId: string,
    params?: {
      startDate?: string;
      endDate?: string;
      page?: number;
      limit?: number;
    },
  ): Promise<CommissionHistoryResponse> {
    const query = new URLSearchParams();
    if (params?.startDate) query.set("startDate", params.startDate);
    if (params?.endDate) query.set("endDate", params.endDate);
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    const url = `/marketer/${marketerId}/commissions${qs ? `?${qs}` : ""}`;
    const response = await apiService.get(url);
    return response as CommissionHistoryResponse;
  }

  async getPerformance(
    marketerId?: string,
    params?: { startDate?: string; endDate?: string },
  ): Promise<MarketerPerformance> {
    const query = new URLSearchParams();
    if (params?.startDate) query.set("startDate", params.startDate);
    if (params?.endDate) query.set("endDate", params.endDate);
    const qs = query.toString();
    const basePath = marketerId
      ? `/marketer/${marketerId}/performance`
      : "/marketer/performance";
    const url = `${basePath}${qs ? `?${qs}` : ""}`;
    const response = await apiService.get(url);
    return response as MarketerPerformance;
  }

  async getOrders(
    marketerId: string,
    params?: {
      startDate?: string;
      endDate?: string;
      status?: string;
      page?: number;
      limit?: number;
    },
  ): Promise<MarketerOrdersResponse> {
    if (!marketerId) {
      throw new Error("marketerId is required to fetch marketer orders");
    }
    const query = new URLSearchParams();
    if (params?.startDate) query.set("startDate", params.startDate);
    if (params?.endDate) query.set("endDate", params.endDate);
    if (params?.status) query.set("status", params.status);
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    const url = `/marketer/${marketerId}/orders${qs ? `?${qs}` : ""}`;
    const response = await apiService.get(url);
    return response as MarketerOrdersResponse;
  }

  async registerMarketer(payload: {
    username?: string;
    email: string;
    firstName: string;
    lastName?: string;
    phone?: string;
    tinNumber?: string;
    address?: string;
    vrn?: string;
  }): Promise<{
    id: string;
    email: string;
    message: string;
    verificationUrl: string;
  }> {
    const response = await apiService.post("/marketer/register", payload);
    return response as {
      id: string;
      email: string;
      message: string;
      verificationUrl: string;
    };
  }

  async getMarketers(): Promise<
    Array<{
      id: string;
      username: string;
      email: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      tinNumber?: string;
      address?: string;
      vrn?: string;
      marketerStatus: string;
      customerCount: number;
      totalOrders: number;
    }>
  > {
    const response = await apiService.get("/marketer/list");
    return response as Array<{
      id: string;
      username: string;
      email: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      tinNumber?: string;
      address?: string;
      vrn?: string;
      marketerStatus: string;
      customerCount: number;
      totalOrders: number;
    }>;
  }

  async getMarketerById(marketerId: string): Promise<{
    id: string;
    username: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    tinNumber?: string | null;
    address?: string | null;
    vrn?: string | null;
    isActive: boolean;
    emailVerified: boolean;
    createdAt: string;
    marketerStatus: string;
    customerCount: number;
    latestApplication: {
      id: string;
      status: string;
      appliedAt: string;
      reviewedAt?: string | null;
      reviewedBy?: string | null;
      notes?: string | null;
    } | null;
  }> {
    if (!marketerId) {
      throw new Error("marketerId is required");
    }
    const response = await apiService.get(`/marketer/marketers/${marketerId}`);
    return response as {
      id: string;
      username: string;
      email: string;
      firstName?: string | null;
      lastName?: string | null;
      phone?: string | null;
      isActive: boolean;
      emailVerified: boolean;
      createdAt: string;
      marketerStatus: string;
      customerCount: number;
      latestApplication: {
        id: string;
        status: string;
        appliedAt: string;
        reviewedAt?: string | null;
        reviewedBy?: string | null;
        notes?: string | null;
      } | null;
    };
  }

  async getApplications(status?: string): Promise<any[]> {
    const qs = status ? `?status=${status}` : "";
    const response = await apiService.get(`/marketer/applications${qs}`);
    return response as any[];
  }

  async reviewApplication(
    id: string,
    decision: "APPROVED" | "REJECTED",
    notes?: string,
  ): Promise<any> {
    const response = await apiService.post(
      `/marketer/applications/${id}/review`,
      { decision, notes },
    );
    return response;
  }

  async applyForMarketer(notes?: string): Promise<any> {
    const response = await apiService.post("/marketer/apply", { notes });
    return response;
  }

  async getMyApplication(): Promise<any | null> {
    const response = await apiService.get("/marketer/my-application");
    return response;
  }

  async revokeMarketer(userId: string): Promise<void> {
    await apiService.delete(`/marketer/${userId}/revoke`);
  }
}

export const marketerService = new MarketerService();
