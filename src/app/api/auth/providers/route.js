import { NextResponse } from "next/server";
import { getEnabledSocialProviders } from "@/lib/social-providers";

export async function GET() {
  return NextResponse.json(getEnabledSocialProviders());
}
