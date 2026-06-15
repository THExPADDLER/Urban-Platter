import { NextRequest, NextResponse } from "next/server";
import { createStaffAccount, deleteStaffAccount, listStaffAccounts, updateStaffPin } from "@/lib/staff-accounts";
import { isOperationalStaffRole, STAFF_ROLE_COOKIE, STAFF_SESSION_COOKIE, STAFF_SESSION_VALUE } from "@/lib/staff-auth";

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

  const body = (await request.json().catch(() => null)) as { name?: string; userId?: string; pin?: string; role?: string } | null;
  if (!body?.name || !body.userId || !body.pin || !isOperationalStaffRole(body.role)) {
    return NextResponse.json({ error: "Name, numeric user ID, 7 digit PIN and role are required." }, { status: 400 });
  }

  try {
    const account = createStaffAccount({ name: body.name, userId: body.userId, pin: body.pin, role: body.role });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create staff account." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!canManageStaff(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { id?: string; pin?: string } | null;
  if (!body?.id || !body.pin) {
    return NextResponse.json({ error: "Account id and new 7 digit PIN are required." }, { status: 400 });
  }

  try {
    const account = updateStaffPin(body.id, body.pin);
    return NextResponse.json({ account });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update PIN." }, { status: 400 });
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
