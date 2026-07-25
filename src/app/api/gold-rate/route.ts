import { NextResponse } from "next/server";
import { getGoldRate } from "@/services/gold-rate.service";
import { safeError } from "@/lib/errors";

export const revalidate = 300; // cache 5 min

export async function GET() {
  try {
    const snapshot = await getGoldRate();
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (err) {
    return safeError(err);
  }
}
