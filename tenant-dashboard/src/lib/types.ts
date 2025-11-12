import { z } from "zod";

// Base pagination schema
export const paginatedResponseSchema = z.object({
  count: z.number(),
  limit: z.number(),
  offset: z.number(),
});

export type PaginatedResponse<T> = {
  count: number;
  limit: number;
  offset: number;
  data: T[];
};

// Tenant Admin User
export const tenantAdminUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  role: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  tenant_id: z.string(),
  actor_type: z.string(),
});

export type TenantAdminUser = z.infer<typeof tenantAdminUserSchema>;

// Login response
export const loginResponseSchema = z.object({
  success: z.boolean(),
  user: tenantAdminUserSchema,
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

// Product schema (minimal fields for dashboard)
export const productSchema = z.object({
  id: z.string(),
  title: z.string(),
  handle: z.string(),
  status: z.string(),
  thumbnail: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Product = z.infer<typeof productSchema>;

// Order schema (minimal fields for dashboard)
export const orderSchema = z.object({
  id: z.string(),
  display_id: z.number(),
  status: z.string(),
  total: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Order = z.infer<typeof orderSchema>;

// Customer schema (minimal fields for dashboard)
export const customerSchema = z.object({
  id: z.string(),
  email: z.string(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Customer = z.infer<typeof customerSchema>;

// Dashboard metrics
export const dashboardMetricsSchema = z.object({
  products: z.object({
    count: z.number(),
  }),
  orders: z.object({
    count: z.number(),
    totalRevenue: z.number(),
  }),
  customers: z.object({
    count: z.number(),
  }),
});

export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>;
