import { NextRequest, NextResponse } from "next/server";
import { STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE } from "@/lib/staff-auth";

export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/restaurent-control-room", request.url));
  response.cookies.delete(STAFF_SESSION_COOKIE);
  response.cookies.delete(STAFF_ROLE_COOKIE);
  return response;
}
