import { NextRequest, NextResponse } from "next/server";
import { isStaffRole, STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE } from "@/lib/staff-auth";
import { verifyStaffAccount } from "@/lib/staff-accounts";

const SESSION_MAX_AGE = 8 * 60 * 60;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { pin?: string; role?: string; username?: string; userId?: string; password?: string } | null;
  const configuredPin = process.env.STAFF_ACCESS_PIN;

  if ((body?.userId || body?.username) && body.pin) {
    const account = verifyStaffAccount(body.userId ?? body.username ?? "", body.pin);
    if (!account) {
      return NextResponse.json({ error: "Invalid staff ID or PIN." }, { status: 401 });
    }
    return createStaffSession(account.role);
  }

  if (!configuredPin) {
    return NextResponse.json({ error: "Staff access is not configured. Set STAFF_ACCESS_PIN on the server." }, { status: 500 });
  }

  if (!body?.pin || body.pin !== configuredPin || !isStaffRole(body.role)) {
    return NextResponse.json({ error: "Invalid staff PIN or role." }, { status: 401 });
  }

  return createStaffSession(body.role);
}

function createStaffSession(role: string) {
  const response = NextResponse.json({ ok: true, role });
  const secure = process.env.NODE_ENV === "production";

  response.cookies.set(STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE, {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure,
  });
  response.cookies.set(STAFF_ROLE_COOKIE, role,
  {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure,
  });

  return response;
}
