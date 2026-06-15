import { StaffRole } from "./types";

export const STAFF_ROLE_COOKIE = "urban_platter_staff_role";
export const STAFF_SESSION_COOKIE = "urban_platter_staff_session";
export const STAFF_SESSION_VALUE = "active";

export const staffRoles: StaffRole[] = ["SUPER_ADMIN", "ADMIN", "WAITER", "KITCHEN", "CASHIER"];
export const operationalStaffRoles: StaffRole[] = ["WAITER", "KITCHEN", "CASHIER"];
export const OWNER_VAULT_PATH = "/urban-platter-owner-vault";

export function isStaffRole(value: string | undefined): value is StaffRole {
  return staffRoles.includes(value as StaffRole);
}

export function isOperationalStaffRole(value: string | undefined): value is StaffRole {
  return operationalStaffRoles.includes(value as StaffRole);
}

export function isAdminPath(pathname: string) {
  return pathname.startsWith("/admin") ||
    pathname.startsWith("/restaurent-control-room/admin") ||
    pathname.startsWith("/restaurent-control-room/super-admin");
}

export function allowedRolesForPath(pathname: string): StaffRole[] {
  if (pathname.startsWith("/restaurent-control-room/super-admin")) return ["SUPER_ADMIN"];
  if (pathname.startsWith("/restaurent-control-room/admin")) return ["SUPER_ADMIN", "ADMIN"];
  if (pathname.startsWith("/restaurent-control-room/waiter")) return ["SUPER_ADMIN", "WAITER"];
  if (pathname.startsWith("/restaurent-control-room/kitchen")) return ["SUPER_ADMIN", "KITCHEN"];
  if (pathname.startsWith("/restaurent-control-room/cashier")) return ["SUPER_ADMIN", "CASHIER"];
  if (pathname.startsWith("/waiter")) return ["SUPER_ADMIN", "WAITER"];
  if (pathname.startsWith("/kitchen")) return ["SUPER_ADMIN", "KITCHEN"];
  if (pathname.startsWith("/cashier")) return ["SUPER_ADMIN", "CASHIER"];
  if (pathname.startsWith("/admin")) return ["SUPER_ADMIN", "ADMIN"];
  return [];
}
