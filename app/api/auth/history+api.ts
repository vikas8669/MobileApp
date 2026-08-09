export async function GET(request: Request) {
  const backendUrl = process.env.EXPO_PUBLIC_API_URL || "https://printpix.onrender.com";
  const authHeader = request.headers.get("authorization");
  try {
    const res = await fetch(`${backendUrl}/api/auth/history`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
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
