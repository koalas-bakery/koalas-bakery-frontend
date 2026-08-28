const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function getApiUrl() {
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  return apiUrl;
}

async function request(path, options = {}) {
  const response = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const body = await response.text();
      if (body) {
        const data = JSON.parse(body);
        message = data.error || message;
      }
    } catch {
      // Use the safe generic message for non-JSON error responses.
    }
    throw new ApiError(message, response.status);
  }

  const body = await response.text();
  if (!body) return null;
  try {
    return JSON.parse(body);
  } catch {
    throw new ApiError("The server returned an invalid response.", response.status);
  }
}

function adminHeaders(secret) {
  if (!secret) throw new Error("Admin secret is required");
  return { Authorization: `Bearer ${secret}` };
}

export const productsApi = {
  list: () => request("/api/products"),
  get: (id) => request(`/api/products/${id}`),
  getFull: async (id) => {
    const [summaries, details] = await Promise.all([
      request("/api/products"),
      request(`/api/products/${id}`),
    ]);
    const summary = summaries.find((product) => product.id === id);
    if (!summary) throw new ApiError("Product not found.", 404);
    return { ...summary, ...details };
  },
  create: (product, secret) =>
    request("/api/products", {
      method: "POST",
      headers: adminHeaders(secret),
      body: JSON.stringify(product),
    }),
  update: (id, product, secret) =>
    request(`/api/products/${id}`, {
      method: "PATCH",
      headers: adminHeaders(secret),
      body: JSON.stringify(product),
    }),
  remove: (id, secret) =>
    request(`/api/products/${id}`, {
      method: "DELETE",
      headers: adminHeaders(secret),
    }),
};

export const ordersApi = {
  listAll: (secret) =>
    request("/api/orders/all", { headers: adminHeaders(secret) }),
  listForCustomer: (customerName, phone) =>
    request(
      `/api/orders?customer_name=${encodeURIComponent(customerName)}&phone=${encodeURIComponent(phone)}`,
    ),
  create: (order) =>
    request("/api/orders", {
      method: "POST",
      body: JSON.stringify(order),
    }),
  updateStatus: (id, status, secret) =>
    request(`/api/orders/${id}/${encodeURIComponent(status)}`, {
      method: "PATCH",
      headers: adminHeaders(secret),
    }),
};
