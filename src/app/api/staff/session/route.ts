import { NextRequest, NextResponse } from "next/server";
import { isOperationalStaffRole, STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE } from "@/lib/staff-auth";
import { verifyStaffAccount } from "@/lib/staff-accounts";

const SESSION_MAX_AGE = 8 * 60 * 60;

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { pin?: string; username?: string; userId?: string } | null;

  if ((body?.userId || body?.username) && body.pin) {
    const account = verifyStaffAccount(body.userId ?? body.username ?? "", body.pin);
    if (!account) {
      return NextResponse.json({ error: "Invalid staff ID or PIN." }, { status: 401 });
    }
    if (!isOperationalStaffRole(account.role)) {
      return NextResponse.json({ error: "This login is not available from the staff entrance." }, { status: 403 });
    }
    return createStaffSession(account.role);
  }

  return NextResponse.json({ error: "Staff ID and 7 digit PIN are required." }, { status: 400 });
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
