export function parseJwt(token: string): Record<string, unknown> | null {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string | null | undefined, clockSkewSeconds = 30): boolean {
  if (!token) return true;
  // Remover prefijo "Bearer " si viene incluido
  const raw = token.replace(/^Bearer\s+/i, "").trim();
  const payload = parseJwt(raw);
  // Si no es un JWT (sin claim exp), no podemos determinarlo localmente -> no forzar logout
  if (!payload || typeof payload.exp !== "number") return false;
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowInSeconds + clockSkewSeconds;
}

export function getTokenExpiryMs(token: string | null | undefined): number | null {
  if (!token) return null;
  const raw = token.replace(/^Bearer\s+/i, "").trim();
  const payload = parseJwt(raw);
  if (!payload || typeof payload.exp !== "number") return null;
  return payload.exp * 1000;
}
