import { createHash, randomUUID } from "crypto";
import { StaffRole, StaffUser } from "./types";
import { staffUsers } from "./data";
import { isStaffRole } from "./staff-auth";

export interface StaffAccount extends StaffUser {
  username: string;
  passwordHash: string;
}

interface StaffAccountStore {
  accounts: StaffAccount[];
}

const globalStore = globalThis as typeof globalThis & { urbanPlatterStaffAccounts?: StaffAccountStore };

function passwordHash(password: string) {
  return createHash("sha256").update(password).digest("hex");
}

function seedAccounts(): StaffAccount[] {
  return staffUsers.map((staff) => ({
    ...staff,
    username: staff.role.toLowerCase().replace("_", "-"),
    passwordHash: "",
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

export function createStaffAccount(input: { name: string; username: string; password: string; role: StaffRole }) {
  const username = input.username.trim().toLowerCase();
  const name = input.name.trim();

  if (!name || !username || input.password.length < 6 || !isStaffRole(input.role)) {
    throw new Error("Name, username, role and a password with at least 6 characters are required.");
  }

  const current = store();
  if (current.accounts.some((account) => account.username === username)) {
    throw new Error("This username already exists.");
  }

  const account: StaffAccount = {
    id: `staff_${randomUUID()}`,
    name,
    username,
    role: input.role,
    permissions: permissionsForRole(input.role),
    active: true,
    passwordHash: passwordHash(input.password),
    createdAt: new Date().toISOString(),
  };

  current.accounts = [account, ...current.accounts];
  return toSafeAccount(account);
}

export function deleteStaffAccount(id: string) {
  const current = store();
  current.accounts = current.accounts.filter((account) => account.id !== id);
}

export function verifyStaffAccount(username: string, password: string) {
  const account = store().accounts.find((candidate) => candidate.username === username.trim().toLowerCase());
  if (!account || !account.active || !account.passwordHash) return null;
  if (account.passwordHash !== passwordHash(password)) return null;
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
    username: account.username,
    role: account.role,
    permissions: account.permissions,
    active: account.active,
    createdAt: account.createdAt,
  };
}
