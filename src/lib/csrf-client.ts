let cachedToken: string | null = null;

export async function getCsrfTokenClient(): Promise<string | null> {
  if (cachedToken) return cachedToken;
  try {
    const res = await fetch("/api/csrf");
    if (!res.ok) return null;
    const data = await res.json();
    cachedToken = data.token ?? null;
    return cachedToken;
  } catch {
    return null;
  }
}

export function clearCsrfToken() {
  cachedToken = null;
}

export async function csrfHeaders(): Promise<Record<string, string>> {
  const token = await getCsrfTokenClient();
  if (!token) return {};
  return { "x-csrf-token": token };
}