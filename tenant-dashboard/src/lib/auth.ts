export const TOKEN_COOKIE_NAME = "ta_token";
export const TENANT_ID_COOKIE_NAME = "ta_tenant_id";

export function getTokenFromCookie(): string | null {
  if (typeof window === "undefined") return null; // Server-side

  // First try cookies
  const cookies = document.cookie.split(";").map((c) => c.trim());
  console.log("🔍 getTokenFromCookie: All cookies:", cookies);
  const tokenCookie = cookies.find((c) =>
    c.startsWith(`${TOKEN_COOKIE_NAME}=`)
  );

  if (tokenCookie) {
    console.log("🔍 getTokenFromCookie: Token cookie found in cookies");
    const encodedToken = tokenCookie.split("=")[1];
    const token = decodeURIComponent(encodedToken);
    console.log(
      "🔍 getTokenFromCookie: Token value from cookie:",
      token ? token.substring(0, 20) + "..." : "null"
    );
    return token;
  }

  // Fallback to localStorage
  try {
    const tokenFromStorage = localStorage.getItem(TOKEN_COOKIE_NAME);
    if (tokenFromStorage) {
      console.log(
        "🔍 getTokenFromCookie: Token found in localStorage:",
        tokenFromStorage.substring(0, 20) + "..."
      );
      return tokenFromStorage;
    }
  } catch (error) {
    console.error(
      "🔍 getTokenFromCookie: Error reading from localStorage:",
      error
    );
  }

  console.log("🔍 getTokenFromCookie: Token not found anywhere");
  return null;
}

export function getTenantIdFromCookie(): string | null {
  if (typeof window === "undefined") return null; // Server-side
  const cookies = document.cookie.split(";").map((c) => c.trim());
  const tenantCookie = cookies.find((c) =>
    c.startsWith(`${TENANT_ID_COOKIE_NAME}=`)
  );
  console.log("🔍 getTenantIdFromCookie: Tenant cookie found:", !!tenantCookie);
  const encodedTenantId = tenantCookie ? tenantCookie.split("=")[1] : null;
  const tenantId = encodedTenantId ? decodeURIComponent(encodedTenantId) : null;
  console.log("🔍 getTenantIdFromCookie: TenantId value:", tenantId || "null");
  return tenantId;
}

// Client-side cookie utilities
export function setClientCookies(token: string, tenantId: string) {
  console.log("🔍 setClientCookies: Setting cookies for authentication");

  // Calculate expiration date (7 days from now)
  const expires = new Date();
  expires.setTime(expires.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const expiresString = expires.toUTCString();

  // Always prioritize cookies for server-side auth route access
  let tokenInCookie = false;
  let tenantInCookie = false;

  try {
    // Set tenant cookie first
    const tenantCookieString = `${TENANT_ID_COOKIE_NAME}=${encodeURIComponent(
      tenantId
    )}; path=/; expires=${expiresString}`;
    document.cookie = tenantCookieString;

    const cookiesAfterTenant = document.cookie.split(";").map((c) => c.trim());
    tenantInCookie = cookiesAfterTenant.some((c) =>
      c.startsWith(`${TENANT_ID_COOKIE_NAME}=`)
    );
  } catch (error) {
    console.error("🔍 setClientCookies: Error setting tenant cookie:", error);
  }

  try {
    // Set token cookie
    const tokenCookieString = `${TOKEN_COOKIE_NAME}=${encodeURIComponent(
      token
    )}; path=/; expires=${expiresString}`;
    document.cookie = tokenCookieString;

    const cookiesAfterToken = document.cookie.split(";").map((c) => c.trim());
    tokenInCookie = cookiesAfterToken.some((c) =>
      c.startsWith(`${TOKEN_COOKIE_NAME}=`)
    );
  } catch (error) {
    console.error("🔍 setClientCookies: Error setting token cookie:", error);
  }

  // If token couldn't be stored in cookie, use localStorage as last resort
  if (!tokenInCookie) {
    try {
      localStorage.setItem(TOKEN_COOKIE_NAME, token);
      console.log(
        "🔍 setClientCookies: Token stored in localStorage (fallback)"
      );
    } catch (error) {
      console.error("🔍 setClientCookies: Failed to store token:", error);
    }
  }

  console.log(
    "🔍 setClientCookies: Final status - tenant:",
    tenantInCookie,
    "token:",
    tokenInCookie
  );
}

export function clearClientCookies() {
  // Clear from cookies
  document.cookie = `${TOKEN_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  document.cookie = `${TENANT_ID_COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;

  // Clear from localStorage
  try {
    localStorage.removeItem(TOKEN_COOKIE_NAME);
    localStorage.removeItem(TENANT_ID_COOKIE_NAME);
  } catch (error) {
    console.error("🔍 clearClientCookies: Error clearing localStorage:", error);
  }
}
