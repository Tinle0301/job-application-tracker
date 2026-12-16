// emailSyncAccess.ts — who may use Gmail sync. Gmail read access needs Google
// verification before the public can use it, so until then sync can be limited
// to a list of invited emails (VITE_EMAIL_SYNC_USERS in the app, EMAIL_SYNC_USERS
// on the server). An empty list means everyone.

export function parseEmailList(raw: string | undefined | null): string[] {
  return (raw ?? '')
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export function emailSyncAllowed(list: string[], email: string | undefined | null): boolean {
  if (list.length === 0) return true
  return !!email && list.includes(email.trim().toLowerCase())
}
