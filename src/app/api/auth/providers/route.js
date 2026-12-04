import { connection, NextResponse } from "next/server";
import { getEnabledSocialProviders } from "@/lib/social-providers";

export async function GET() {
  await connection();
  return NextResponse.json(getEnabledSocialProviders());
}
