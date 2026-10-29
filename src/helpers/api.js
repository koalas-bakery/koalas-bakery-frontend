const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, code = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function getApiUrl() {
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  return apiUrl;
}

async function request(path, options = {}, authenticated = false) {
  let response;

  try {
    response = await fetch(`${getApiUrl()}${path}`, {
      ...options,
      credentials: authenticated ? "include" : "omit",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Unable to connect to the server. Please try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  const text = await response.text();

  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new ApiError(
          "The server returned an invalid response.",
          response.status,
          "INVALID_RESPONSE",
        );
      }
    }
  }

  if (!response.ok) {
    console.error("[API HTTP ERROR]", {
      url: response.url,
      status: response.status,
      contentType: response.headers.get("content-type"),
      server: response.headers.get("server"),
      cfRay: response.headers.get("cf-ray"),
    });

    throw new ApiError(
      data?.error || "Something went wrong. Please try again.",
      response.status,
      data?.code ?? null,
    );
  }

  return data;
}

export const adminApi = {
  login: (secret) =>
    request(
      "/api/admin/login",
      {
        method: "POST",
        body: JSON.stringify({ pw: secret }),
      },
      true,
    ),

  logout: () => request("/api/admin/logout", { method: "DELETE" }, true),

  products: () => request("/api/admin/products/all", {}, true),

  createProduct: (product) =>
    request(
      "/api/admin/products/new",
      {
        method: "POST",
        body: JSON.stringify(product),
      },
      true,
    ),

  updateProduct: (id, product) =>
    request(
      `/api/admin/products/update/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(product),
      },
      true,
    ),

  uploadImage: (size, type) =>
    request(
      "/api/admin/upload",
      {
        method: "POST",
        body: JSON.stringify({ size, type }),
      },
      true,
    ),

  orders: () => request("/api/admin/orders/all", {}, true),

  updateOrderStatus: (id, status) =>
    request(
      `/api/admin/orders/${encodeURIComponent(id)}/${encodeURIComponent(status)}`,
      {
        method: "PATCH",
      },
      true,
    ),
};

export const productsApi = {
  all: (options = {}) => request("/api/products", options),
  single: (slug, options = {}) =>
    request(`/api/products/${encodeURIComponent(slug)}`, options),
};

export const ordersApi = {
  track: ({ order_number, phone, email }) =>
    request("/api/orders/track", {
      method: "POST",
      body: JSON.stringify({
        order_number,
        phone,
        email,
      }),
    }),

  create: (orderInfo) =>
    request("/api/orders", {
      method: "POST",
      body: JSON.stringify(orderInfo),
    }),
};

export const cartApi = {
  quote: (items, options = {}) =>
    request("/api/cart/quote", {
      ...options,
      method: "POST",
      body: JSON.stringify({ items }),
    }),
};
