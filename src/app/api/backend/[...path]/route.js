import { NextResponse } from "next/server";

function getBackendBaseUrl() {
  const configured =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://social-dev-platform-server.vercel.app"
      : "http://localhost:5000");

  return configured.trim().replace(/\/+$/, "");
}

async function forwardToBackend(request, context) {
  const { path = [] } = await context.params;
  const normalizedSegments = Array.isArray(path) ? path : [path];
  const targetPath = normalizedSegments.join("/");

  // Restrict proxy to valid backend API namespaces
  if (!["events", "joins", "health"].includes(normalizedSegments[0])) {
    return NextResponse.json(
      {
        success: false,
        message: "Unknown backend route.",
        errors: null,
      },
      { status: 404 }
    );
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = `${getBackendBaseUrl()}/api/${targetPath}${incomingUrl.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const authorization = request.headers.get("authorization");

  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  if (authorization) {
    headers.set("Authorization", authorization);
  }

  const fetchInit = {
    method: request.method,
    headers,
    cache: "no-store",
  };

  if (!["GET", "HEAD"].includes(request.method)) {
    const bodyText = await request.text();
    if (bodyText) {
      fetchInit.body = bodyText;
    }
  }

  try {
    const backendResponse = await fetch(targetUrl, fetchInit);
    const responseText = await backendResponse.text();
    const responseContentType =
      backendResponse.headers.get("content-type") || "application/json; charset=utf-8";

    if (backendResponse.status >= 500 && !responseContentType.includes("application/json")) {
      return NextResponse.json(
        {
          success: false,
          message: "Backend server is temporarily unavailable. Please try again shortly.",
          errors: null,
        },
        { status: backendResponse.status }
      );
    }

    return new NextResponse(responseText, {
      status: backendResponse.status,
      headers: {
        "Content-Type": responseContentType,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to reach the backend API service. Please try again shortly.",
        errors: null,
      },
      { status: 502 }
    );
  }
}

export async function GET(request, context) {
  return forwardToBackend(request, context);
}

export async function POST(request, context) {
  return forwardToBackend(request, context);
}

export async function PATCH(request, context) {
  return forwardToBackend(request, context);
}

export async function DELETE(request, context) {
  return forwardToBackend(request, context);
}
