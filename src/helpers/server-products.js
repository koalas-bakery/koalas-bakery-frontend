import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getProductViaServiceBinding(slug) {
  const { env } = getCloudflareContext();

  const url = new URL(
    `/api/products/${encodeURIComponent(slug)}`,
    "https://api.koalasbakery.com",
  );

  const response = await env.BACKEND.fetch(
    new Request(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }),
  );

  const text = await response.text();

  let data = null;
  let validJson = true;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      validJson = false;
    }
  }

  if (!response.ok) {
    const error = new Error(
      data?.error || `Product API request failed (${response.status})`,
    );

    error.status = response.status;
    error.code = data?.code ?? null;

    throw error;
  }

  if (text && !validJson) {
    const error = new Error("The server returned an invalid response.");

    error.status = response.status;
    error.code = "INVALID_RESPONSE";

    throw error;
  }

  return data;
}
