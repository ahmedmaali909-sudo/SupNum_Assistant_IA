import { NextResponse } from "next/server";

import { getHealthStatus } from "@/src/backend/health";

export function GET() {
  return NextResponse.json({ status: getHealthStatus() });
}
