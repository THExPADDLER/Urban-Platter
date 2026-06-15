import { NextRequest, NextResponse } from "next/server";
import { allowedRolesForPath, isAdminPath, isStaffRole, STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE } from "@/lib/staff-auth";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const allowedRoles = allowedRolesForPath(pathname);

  if (allowedRoles.length === 0) {
    return NextResponse.next();
  }

  const session = request.cookies.get(STAFF_SESSION_COOKIE)?.value;
  const role = request.cookies.get(STAFF_ROLE_COOKIE)?.value;

  if (session !== STAFF_SESSION_VALUE || !isStaffRole(role)) {
    if (isAdminPath(pathname)) return redirectToPublicHome(request);
    return redirectToStaffLogin(request, "login");
  }

  if (!allowedRoles.includes(role)) {
    if (isAdminPath(pathname)) return redirectToPublicHome(request);
    return redirectToStaffLogin(request, "role");
  }

  return NextResponse.next();
}

function redirectToPublicHome(request: NextRequest) {
  return NextResponse.redirect(new URL("/", request.url));
}

function redirectToStaffLogin(request: NextRequest, reason: "login" | "role") {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/restaurent-control-room";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  loginUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/waiter/:path*",
    "/kitchen/:path*",
    "/cashier/:path*",
    "/restaurent-control-room/admin/:path*",
    "/restaurent-control-room/super-admin/:path*",
    "/restaurent-control-room/waiter/:path*",
    "/restaurent-control-room/kitchen/:path*",
    "/restaurent-control-room/cashier/:path*",
  ],
};
