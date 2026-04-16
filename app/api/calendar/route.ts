import { kv } from "@vercel/kv";
import { NextResponse } from "next/server";

const CALENDAR_KEY = "mexico-city-calendar";

export async function GET() {
  try {
    const data = await kv.get(CALENDAR_KEY);
    if (!data) return NextResponse.json({ placements: [], customItems: [] });
    // Backwards compat: if it's an old-format array, wrap it
    if (Array.isArray(data)) {
      return NextResponse.json({ placements: data, customItems: [] });
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ placements: [], customItems: [] });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Accept both old format (array) and new format ({placements, customItems})
    if (Array.isArray(body)) {
      const data = { placements: body, customItems: [] };
      await kv.set(CALENDAR_KEY, data);
      return NextResponse.json(data);
    }
    if (body && typeof body === "object") {
      const data = {
        placements: Array.isArray(body.placements) ? body.placements : [],
        customItems: Array.isArray(body.customItems) ? body.customItems : [],
      };
      await kv.set(CALENDAR_KEY, data);
      return NextResponse.json(data);
    }
    return NextResponse.json({ error: "Expected object or array" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
