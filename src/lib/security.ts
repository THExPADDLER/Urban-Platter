import { tables } from "./data";
import { TableSession } from "./types";
import { createDeviceFingerprint, minutesFromNow } from "./utils";

export function validateTableToken(tableId: string, token?: string | null) {
  const table = tables.find((candidate) => candidate.tableId === tableId);
  if (!table || !token) return { valid: false, reason: "Invalid QR Code. Please scan your table QR again." };
  if (!table.isActive) return { valid: false, reason: "This table QR is disabled. Please call the cashier." };
  if (table.secureToken !== token) return { valid: false, reason: "Invalid QR Code. Please scan your table QR again." };
  if (new Date(table.sessionExpiry).getTime() < Date.now()) {
    return { valid: false, reason: "This QR session expired. Please scan your table QR again." };
  }
  return { valid: true, table };
}

export function createTableSession(tableId: string): TableSession {
  return {
    sessionId: `sess_${tableId}_${crypto.randomUUID()}`,
    tableId,
    sessionToken: crypto.randomUUID(),
    deviceFingerprint: createDeviceFingerprint(),
    ipAddress: "captured-server-side-on-deploy",
    startedAt: new Date().toISOString(),
    expiresAt: minutesFromNow(120),
    isActive: true,
  };
}
