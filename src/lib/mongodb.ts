// The MongoDB connection string is a server-only secret (never exposed to the
// client), so pages can't check it directly. Instead we always attempt the
// network call; each call site already falls back to localStorage if the
// request fails (e.g. MONGODB_URI isn't configured yet on the server).
export function hasValidMongoEnv() {
  return true;
}
