export async function POST(request: Request) {
  const backendUrl = process.env.EXPO_PUBLIC_API_URL || "https://printpix.onrender.com";
  try {
    const body = await request.json();
    const res = await fetch(`${backendUrl}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
