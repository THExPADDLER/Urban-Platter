import { NextRequest, NextResponse } from "next/server";
import { createStaffAccount, deleteStaffAccount, listStaffAccounts } from "@/lib/staff-accounts";
import { isStaffRole, STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE } from "@/lib/staff-auth";

function canManageStaff(request: NextRequest) {
  const session = request.cookies.get(STAFF_SESSION_COOKIE)?.value;
  const role = request.cookies.get(STAFF_ROLE_COOKIE)?.value;
  return session === STAFF_SESSION_VALUE && (role === "SUPER_ADMIN" || role === "ADMIN");
}

export function GET(request: NextRequest) {
  if (!canManageStaff(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ accounts: listStaffAccounts() });
}

export async function POST(request: NextRequest) {
  if (!canManageStaff(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { name?: string; username?: string; password?: string; role?: string } | null;
  if (!body?.name || !body.username || !body.password || !isStaffRole(body.role)) {
    return NextResponse.json({ error: "Name, username, password and role are required." }, { status: 400 });
  }

  try {
    const account = createStaffAccount({ name: body.name, username: body.username, password: body.password, role: body.role });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create staff account." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!canManageStaff(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Account id is required." }, { status: 400 });
  deleteStaffAccount(id);
  return NextResponse.json({ ok: true });
}
