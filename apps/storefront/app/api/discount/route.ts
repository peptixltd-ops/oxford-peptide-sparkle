import { NextRequest, NextResponse } from "next/server";
import { quoteDiscount } from "@/lib/checkout-server";

/** POST { code, lines:[{merchandiseId,quantity}] } -> { code, discount } or 400 { error }. */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return NextResponse.json(await quoteDiscount(body.lines || [], String(body.code || "")));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not check that code." }, { status: 400 });
  }
}
