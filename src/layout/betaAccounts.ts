// Prototype stand-in for the account service.
// Swap `isRegisteredAccount` for a real lookup (e.g. POST /auth/check-email) once the backend exists.

const STORAGE_KEY = "uiarc-beta-accounts";
// Existing demo account so the "already registered" path can be tried without a beta code.
const SEED_ACCOUNTS = ["demo@studio.com"];
const LOOKUP_MS = 450;

function readAccounts(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...SEED_ACCOUNTS];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [...SEED_ACCOUNTS];
  } catch {
    return [...SEED_ACCOUNTS];
  }
}

/** Whether this email (or social identity) already has an account. */
export async function isRegisteredAccount(identity: string): Promise<boolean> {
  await new Promise((resolve) => window.setTimeout(resolve, LOOKUP_MS));
  return readAccounts().includes(identity.toLowerCase());
}

/** Called after a new account passes the beta code check. */
export function registerAccount(identity: string): void {
  const next = Array.from(new Set([...readAccounts(), identity.toLowerCase()]));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
