import { kv } from "@vercel/kv";
import { NextResponse } from "next/server";

const VOTES_KEY = "mexico-city-votes";

export async function GET() {
  try {
    const votes = (await kv.get(VOTES_KEY)) || {};
    return NextResponse.json(votes);
  } catch {
    return NextResponse.json({});
  }
}

export async function POST(request: Request) {
  try {
    const { activityId, voter, rating } = await request.json();

    if (!activityId || !voter || rating === undefined) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const votes: Record<string, Record<string, number>> =
      (await kv.get(VOTES_KEY)) || {};

    if (!votes[activityId]) {
      votes[activityId] = {};
    }

    votes[activityId][voter] = rating;

    await kv.set(VOTES_KEY, votes);

    return NextResponse.json(votes);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to save vote" },
      { status: 500 }
    );
  }
}
