export async function GET() {
  const backendUrl = process.env.EXPO_PUBLIC_API_URL || "https://printpix.onrender.com";
  try {
    const res = await fetch(`${backendUrl}/health`);
    if (res.ok) {
      const data = await res.json();
      return Response.json(data);
    }
  } catch (e) {
    // Fallback if remote backend is asleep or starting up
  }
  return Response.json({ success: true, message: "PrintPix Expo API is online" });
}
