export type UserRole = "admin" | "organizer" | "exhibitor" | "attendee";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string | null;
  phone?: string | null;
  logo?: string | null;
  companyDescription?: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

const STORAGE_KEY = "event_sphere_auth";

export function saveAuth(auth: AuthResponse) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // ignore storage errors
  }
}

export function getAuth(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || !parsed.token || !parsed.user) return null;
    const u = parsed.user as Record<string, unknown>;
    const id = u?.id ?? u?._id;
    const normalizedUser: AuthUser = {
      id: id != null ? String(id) : "",
      name: (u?.name as string) ?? "",
      email: (u?.email as string) ?? "",
      role: (u?.role as UserRole) ?? "attendee",
      companyName: (u?.companyName as string | null) ?? null,
      phone: (u?.phone as string | null) ?? null,
      logo: (u?.logo as string | null) ?? null,
      companyDescription: (u?.companyDescription as string | null) ?? null
    };
    if (!normalizedUser.id || !normalizedUser.email) return null;
    return { token: String(parsed.token), user: normalizedUser };
  } catch {
    return null;
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getAuthToken(): string | null {
  return getAuth()?.token ?? null;
}

export function getCurrentUser(): AuthUser | null {
  return getAuth()?.user ?? null;
}

