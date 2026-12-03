import { NextResponse } from "next/server";
import { getEnabledSocialProviders } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(getEnabledSocialProviders());
}
