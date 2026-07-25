import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/secure-session";
import { saveUploadFile } from "@/services/upload.service";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { safeError } from "@/lib/errors";
import { verifyCsrf } from "@/lib/csrf";

export async function POST(req: NextRequest) {
  if (!(await verifyCsrf(req))) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const rl = rateLimit(req, { limit: 10, windowMs: 60 * 60 * 1000 });
  if (!rl.ok) return tooManyRequestsResponse(rl.resetAt);

  const session = await verifySession(req);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }

    const url = await saveUploadFile(file);
    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    return safeError(err);
  }
}