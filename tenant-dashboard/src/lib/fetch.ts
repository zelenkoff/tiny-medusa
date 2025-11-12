export class FetchError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = "FetchError";
  }
}

// Convenience functions for common endpoints
export async function getProducts(params?: {
  limit?: number;
  offset?: number;
  q?: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const searchParams = new URLSearchParams();
  if (params?.limit) searchParams.set("limit", params.limit.toString());
  if (params?.offset) searchParams.set("offset", params.offset.toString());
  if (params?.q) searchParams.set("q", params.q);

  const query = searchParams.toString();
  const url = `${baseUrl}/api/products${query ? `?${query}` : ""}`;

  console.log("🔍 getProducts: baseUrl =", baseUrl);
  console.log("🔍 getProducts: final URL =", url);
  console.log("🔍 getProducts: Using HTTP-only cookies for authentication");

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      // Browser will automatically send HTTP-only cookies
      credentials: "same-origin",
    });

    console.log(
      "response",
      url,
      response.ok,
      response.status,
      response.statusText
    );

    if (!response.ok) {
      if (response.status === 401) {
        throw new FetchError("Unauthorized", 401);
      }

      const errorData = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new FetchError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }

    console.error("API fetch error:", error);
    throw new FetchError("Network error", 0, error);
  }
}

export async function getOrders(params?: {
  limit?: number;
  offset?: number;
  q?: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const searchParams = new URLSearchParams();
  if (params?.limit) searchParams.set("limit", params.limit.toString());
  if (params?.offset) searchParams.set("offset", params.offset.toString());
  if (params?.q) searchParams.set("q", params.q);

  const query = searchParams.toString();
  const url = `${baseUrl}/api/orders${query ? `?${query}` : ""}`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      // Browser will automatically send HTTP-only cookies
      credentials: "same-origin",
    });

    console.log(
      "response",
      url,
      response.ok,
      response.status,
      response.statusText
    );

    if (!response.ok) {
      if (response.status === 401) {
        throw new FetchError("Unauthorized", 401);
      }

      const errorData = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new FetchError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }

    console.error("API fetch error:", error);
    throw new FetchError("Network error", 0, error);
  }
}

export async function getCustomers(params?: {
  limit?: number;
  offset?: number;
  q?: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const searchParams = new URLSearchParams();
  if (params?.limit) searchParams.set("limit", params.limit.toString());
  if (params?.offset) searchParams.set("offset", params.offset.toString());
  if (params?.q) searchParams.set("q", params.q);

  const query = searchParams.toString();
  const url = `${baseUrl}/api/customers${query ? `?${query}` : ""}`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      // Browser will automatically send HTTP-only cookies
      credentials: "same-origin",
    });

    console.log(
      "response",
      url,
      response.ok,
      response.status,
      response.statusText
    );

    if (!response.ok) {
      if (response.status === 401) {
        throw new FetchError("Unauthorized", 401);
      }

      const errorData = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new FetchError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }

    console.error("API fetch error:", error);
    throw new FetchError("Network error", 0, error);
  }
}

export async function getCurrentTenantAdmin() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const url = `${baseUrl}/api/tenant-admin/me-as-user`;

  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      // Browser will automatically send HTTP-only cookies
      credentials: "same-origin",
    });

    console.log(
      "response",
      url,
      response.ok,
      response.status,
      response.statusText
    );

    if (!response.ok) {
      if (response.status === 401) {
        throw new FetchError("Unauthorized", 401);
      }

      const errorData = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new FetchError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }

    console.error("API fetch error:", error);
    throw new FetchError("Network error", 0, error);
  }
}

// Helper for dashboard metrics calculation
export async function getDashboardMetrics() {
  const [products, orders, customers] = await Promise.all([
    getProducts({ limit: 1 }), // Just get count
    getOrders({ limit: 1 }),
    getCustomers({ limit: 1 }),
  ]);

  // For revenue, we'd need to calculate from orders
  // This is a simplified version - in real app you'd want a dedicated endpoint
  const totalRevenue = 0; // Placeholder - would need to sum order totals

  return {
    products: { count: products.products.count },
    orders: { count: orders.orders.count, totalRevenue },
    customers: { count: customers.customers.count },
  };
}
