import { StaffRole } from "./types";

const permissions: Record<StaffRole, string[]> = {
  SUPER_ADMIN: ["*"],
  ADMIN: ["menu", "tables", "analytics", "orders", "settings", "staff"],
  WAITER: ["waiter", "tables", "service"],
  KITCHEN: ["kitchen"],
  CASHIER: ["payments", "billing", "tables"],
};

export function canAccess(role: StaffRole, permission: string) {
  return permissions[role].includes("*") || permissions[role].includes(permission);
}

export function roleLabel(role: StaffRole) {
  return role.replace("_", " ");
}
