import { createHash, randomUUID } from "crypto";
import { StaffRole, StaffUser } from "./types";
import { staffUsers } from "./data";
import { isOperationalStaffRole } from "./staff-auth";

export interface StaffAccount extends StaffUser {
  userId: string;
  username: string;
  pinHash: string;
}

interface StaffAccountStore {
  accounts: StaffAccount[];
}

const globalStore = globalThis as typeof globalThis & { urbanPlatterStaffAccounts?: StaffAccountStore };

function pinHash(pin: string) {
  return createHash("sha256").update(pin).digest("hex");
}

function seedAccounts(): StaffAccount[] {
  return staffUsers
    .filter((staff) => isOperationalStaffRole(staff.role))
    .map((staff) => ({
      ...staff,
      userId: seedUserId(staff.role),
      username: seedUserId(staff.role),
      pinHash: "",
      createdAt: new Date().toISOString(),
    }));
}

function store() {
  if (!globalStore.urbanPlatterStaffAccounts) {
    globalStore.urbanPlatterStaffAccounts = { accounts: seedAccounts() };
  }
  return globalStore.urbanPlatterStaffAccounts;
}

export function listStaffAccounts() {
  return store().accounts.map(toSafeAccount);
}

export function createStaffAccount(input: { name: string; userId: string; pin: string; role: StaffRole }) {
  const userId = input.userId.trim();
  const name = input.name.trim();

  if (!name || !/^\d+$/.test(userId) || !/^\d{7}$/.test(input.pin) || !isOperationalStaffRole(input.role)) {
    throw new Error("Name, numeric user ID, role and a 7 digit PIN are required.");
  }

  const current = store();
  if (current.accounts.some((account) => account.userId === userId)) {
    throw new Error("This user ID already exists.");
  }

  const account: StaffAccount = {
    id: `staff_${randomUUID()}`,
    name,
    userId,
    username: userId,
    role: input.role,
    permissions: permissionsForRole(input.role),
    active: true,
    pinHash: pinHash(input.pin),
    createdAt: new Date().toISOString(),
  };

  current.accounts = [account, ...current.accounts];
  return toSafeAccount(account);
}

export function updateStaffPin(id: string, pin: string) {
  if (!/^\d{7}$/.test(pin)) {
    throw new Error("PIN must be exactly 7 digits.");
  }
  const current = store();
  const account = current.accounts.find((candidate) => candidate.id === id);
  if (!account || !account.pinHash) {
    throw new Error("Account not found or PIN login is not enabled for this account.");
  }
  account.pinHash = pinHash(pin);
  return toSafeAccount(account);
}

export function deleteStaffAccount(id: string) {
  const current = store();
  current.accounts = current.accounts.filter((account) => account.id !== id);
}

export function verifyStaffAccount(userId: string, pin: string) {
  const normalized = userId.trim();
  const account = store().accounts.find((candidate) => candidate.userId === normalized || candidate.username === normalized);
  if (!account || !account.active || !account.pinHash) return null;
  if (account.pinHash !== pinHash(pin)) return null;
  return account;
}

function permissionsForRole(role: StaffRole) {
  if (role === "SUPER_ADMIN") return ["*"];
  if (role === "ADMIN") return ["menu", "tables", "analytics", "orders", "settings", "staff"];
  if (role === "WAITER") return ["waiter", "tables", "service"];
  if (role === "KITCHEN") return ["kitchen"];
  return ["payments", "billing", "tables"];
}

function toSafeAccount(account: StaffAccount) {
  return {
    id: account.id,
    name: account.name,
    userId: account.userId,
    username: account.username,
    role: account.role,
    permissions: account.permissions,
    active: account.active,
    createdAt: account.createdAt,
  };
}

function seedUserId(role: StaffRole) {
  if (role === "SUPER_ADMIN") return "100000";
  if (role === "ADMIN") return "200000";
  if (role === "WAITER") return "300000";
  if (role === "KITCHEN") return "400000";
  return "500000";
}
