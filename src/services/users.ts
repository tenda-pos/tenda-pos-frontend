import { apiService } from "./api";
import type {
  CreateUserDto,
  UpdateUserDto,
  UserQueryDto,
} from "@/types/user.types";
import type { AuthUser } from "@/types/auth.types";

export interface PaginatedUsers {
  data: AuthUser[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface UserStats {
  total: number;
  active: number;
  locked: number;
  byRole: {
    ADMIN: number;
    CASHIER: number;
    SHOPPER: number;
  };
}

export class UsersService {
  async getUsers(query?: UserQueryDto): Promise<PaginatedUsers> {
    return apiService.get("/users", { params: query });
  }

  async getUser(id: string): Promise<AuthUser> {
    if (!id || id === "undefined" || id === "new") {
      throw new Error("Invalid user ID provided");
    }
    return apiService.get(`/users/${id}`);
  }

  async getUserStats(): Promise<UserStats> {
    return apiService.get("/users/stats");
  }

  async createUser(data: CreateUserDto): Promise<AuthUser> {
    return apiService.post("/users", data);
  }

  async createCustomer(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    tinNumber?: string;
    vrn?: string;
  }): Promise<{ message: string }> {
    return apiService.post("/users/create-customer", data);
  }

  async createShopper(data: {
    firstName: string;
    lastName: string;
    email: string;
  }): Promise<{ message: string }> {
    return apiService.post("/users/shoppers", data);
  }

  async createShopperByAdmin(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    tinNumber?: string;
    vrn?: string;
  }): Promise<AuthUser> {
    return apiService.post("/users/shoppers", data);
  }

  async registerShopper(data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone: string;
    tinNumber?: string;
    vrn?: string;
  }): Promise<{
    id: string;
    username: string;
    email: string;
    message: string;
  }> {
    return apiService.post("/users/register", data);
  }

  async searchShoppers(query: {
    query: string;
    limit?: number;
  }): Promise<PaginatedUsers> {
    return apiService.get("/users/shoppers/search", { params: query });
  }

  async searchUsers(query: {
    q: string;
    role?: "ADMIN" | "CASHIER" | "SHOPPER" | "MARKETER";
    limit?: number;
  }): Promise<AuthUser[]> {
    return apiService.get("/users/search", { params: query });
  }

  async updateShopper(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string | null;
      tinNumber?: string | null;
      vrn?: string | null;
    },
  ): Promise<{ message: string }> {
    return apiService.patch(`/users/shoppers/${id}`, data);
  }

  async deleteShopper(id: string): Promise<{ message: string }> {
    return apiService.delete(`/users/shoppers/${id}`);
  }

  async resendActivationEmail(id: string): Promise<{ message: string }> {
    return apiService.post(`/users/${id}/resend-activation`);
  }

  async updateUser(id: string, data: UpdateUserDto): Promise<AuthUser> {
    return apiService.patch(`/users/${id}`, data);
  }

  async activateUser(id: string): Promise<AuthUser> {
    return apiService.post(`/users/${id}/activate`);
  }

  async deactivateUser(id: string): Promise<AuthUser> {
    return apiService.post(`/users/${id}/deactivate`);
  }

  async unlockUser(id: string): Promise<AuthUser> {
    return apiService.post(`/users/${id}/unlock`);
  }

  async deleteUser(id: string): Promise<void> {
    return apiService.delete(`/users/${id}`);
  }
}

export const usersService = new UsersService();
