import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export async function GET(request: NextRequest) {
  return handleAuthenticatedRequest(request, "tenant-admin/me-as-user");
}

async function handleAuthenticatedRequest(
  request: NextRequest,
  endpoint: string
) {
  try {
    // Get token from HTTP-only cookies
    const cookieStore = await cookies();
    const token = cookieStore.get("ta_token")?.value;

    console.log(
      "🔍 API me-as-user: Token from HTTP-only cookie:",
      !!token ? "Present" : "Missing"
    );

    if (!token) {
      console.log("🔍 API me-as-user: No token found, returning 401");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Build target URL
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const queryString = searchParams.toString();
    const targetUrl = `${env.MEDUSA_BACKEND_URL}/${endpoint}${
      queryString ? `?${queryString}` : ""
    }`;

    // Forward the request with auth header
    const response = await fetch(targetUrl, {
      method: request.method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    // Return the response
    const responseBody = await response.arrayBuffer();
    const responseHeaders = new Headers();

    // Copy response headers (excluding problematic ones)
    for (const [key, value] of response.headers.entries()) {
      if (key.toLowerCase() !== "set-cookie") {
        responseHeaders.set(key, value);
      }
    }

    return new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error(`API ${request.method} ${endpoint} error:`, error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
