import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Proxy download route — bypasses CORS by fetching from backend server-side.
 *
 * Usage: GET /api/download?url=<encoded-url>&name=<encoded-filename>
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const fileUrl = searchParams.get("url");
  const fileName = searchParams.get("name") || "download";

  if (!fileUrl) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
  }

  // Build full URL if relative
  const fullUrl = fileUrl.startsWith("http") ? fileUrl : `${API_BASE}${fileUrl}`;

  try {
    // Forward cookies from the client request to the backend
    const cookieHeader = request.headers.get("cookie") || "";

    const response = await fetch(fullUrl, {
      headers: {
        Cookie: cookieHeader,
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream returned ${response.status}` },
        { status: response.status },
      );
    }

    const blob = await response.blob();
    const contentType = response.headers.get("content-type") || "application/octet-stream";

    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}
