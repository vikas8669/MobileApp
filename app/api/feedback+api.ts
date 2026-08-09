export async function GET(request: Request) {
  const backendUrl = process.env.EXPO_PUBLIC_API_URL || "https://printpix.onrender.com";
  const url = new URL(request.url);
  try {
    const res = await fetch(`${backendUrl}/api/feedback${url.search}`, {
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (e: any) {
    return Response.json(
      { success: false, message: e.message || "Failed to reach backend server" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const backendUrl = process.env.EXPO_PUBLIC_API_URL || "https://printpix.onrender.com";
  const authHeader = request.headers.get("authorization");
  try {
    const body = await request.json();
    const res = await fetch(`${backendUrl}/api/feedback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (e: any) {
    return Response.json(
      { success: false, message: e.message || "Failed to reach backend server" },
      { status: 500 }
    );
  }
}
