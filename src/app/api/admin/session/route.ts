import { NextRequest, NextResponse } from "next/server";
import { STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE } from "@/lib/staff-auth";

const SESSION_MAX_AGE = 8 * 60 * 60;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { pin?: string } | null;
  const configuredPin = process.env.STAFF_ACCESS_PIN;

  if (!configuredPin) {
    return NextResponse.json({ error: "Owner access is not configured on the server." }, { status: 500 });
  }

  if (!body?.pin || body.pin !== configuredPin) {
    return NextResponse.json({ error: "Invalid owner PIN." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true, role: "SUPER_ADMIN" });
  const secure = process.env.NODE_ENV === "production";

  response.cookies.set(STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE, {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure,
  });
  response.cookies.set(STAFF_ROLE_COOKIE, "SUPER_ADMIN", {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure,
  });

  return response;
}
