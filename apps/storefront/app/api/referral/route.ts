import { NextRequest, NextResponse } from "next/server";
import { medusa } from "@/lib/medusa";

function tokenFrom(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1];
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const path = body?.action === "claim" ? "/store/referral/claim" : "/store/referral/profile";
  try {
    const data = await medusa(path, { method: "POST", body, token: tokenFrom(request) });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Referral is unavailable." }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const data = await medusa("/store/referral/profile", { token: tokenFrom(request) });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Referral is unavailable." }, { status: 400 });
  }
}
