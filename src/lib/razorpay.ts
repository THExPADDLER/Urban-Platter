const cleanEnvValue = (value?: string) =>
  (value || "")
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .trim();

const getRazorpayConfig = () => {
  const keyId = cleanEnvValue(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
  const keySecret = cleanEnvValue(process.env.RAZORPAY_KEY_SECRET);

  if (!keyId || !keySecret) {
    throw new Error("Razorpay key id/secret is missing.");
  }

  return {
    keyId,
    keySecret,
    apiBaseUrl: "https://api.razorpay.com/v1",
  };
};

const createAuthHeader = (keyId: string, keySecret: string) =>
  `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;

export async function razorpayFetch<T>(path: string, init: RequestInit = {}) {
  const { keyId, keySecret, apiBaseUrl } = getRazorpayConfig();
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: createAuthHeader(keyId, keySecret),
      ...(init.headers || {}),
    },
  });

  const text = await response.text().catch(() => "");
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.error?.description || data?.error?.reason || "Razorpay request failed.";
    throw new Error(response.status === 401 ? "Razorpay authentication failed. Check test keys." : message);
  }

  return data as T;
}

export const getRazorpayKeyId = () => getRazorpayConfig().keyId;
export const getRazorpayKeySecret = () => getRazorpayConfig().keySecret;
