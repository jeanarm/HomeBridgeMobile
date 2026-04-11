import { api } from "./client";
import { z } from "zod";
import { Conversation, Message, Paginated, Profile } from "./types";
import type { AxiosRequestConfig } from "axios";

/** ---- Types ---- **/
export type RegisterBody = {
  username: string;
  email: string;
  password: string;
  display_name: string;
  country_of_origin?: string | null;
  current_city?: string | null;
  languages?: string[] | null;
};

const Tokens = z.object({ access: z.string(), refresh: z.string() });

/** A looser shape for /me and /profiles/me that may not include user_id */
const ProfileLoose = z
  .object({
    display_name: z.string(),
    country_of_origin: z.string().nullable().optional(),
    current_city: z.string().nullable().optional(),
    profession: z.string().nullable().optional(),
    languages: z.array(z.string()).optional(),
    bio: z.string().nullable().optional(),
    last_active_at: z.string().nullable().optional(),
    avatar: z.string().url().nullable().optional(),
    user_id: z.number().optional(), // optional here
  })
  .passthrough();

/* ---------- small helper ---------- */
function expect<T extends z.ZodTypeAny>(schema: T, data: unknown, ctx: string): z.infer<T> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    console.log(`[${ctx}] schema error:`, parsed.error.issues, "data:", data);
    throw new Error(`Unexpected ${ctx} response from server.`);
  }
  return parsed.data;
}

/* ---------- normalizers ---------- */
function toStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.filter((x) => typeof x === "string") as string[];
  if (typeof v === "string") return v.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}
function emptyToNull(v: unknown): string | null {
  if (v === "" || v == null) return null;
  if (typeof v === "string") return v;
  return null;
}
function normalizeProfileFromMe(data: unknown) {
  if (data && typeof data === "object" && "profile" in (data as any)) {
    const root = data as any;
    const p = root.profile || {};
    return {
      user_id: typeof root.id === "number" ? root.id : undefined,
      display_name: String(p.display_name ?? root.username ?? "User"),
      country_of_origin: emptyToNull(p.country_of_origin),
      current_city: emptyToNull(p.current_city),
      profession: emptyToNull(p.profession),
      languages: toStringArray(p.languages),
      bio: emptyToNull(p.bio),
      last_active_at: p.last_active_at ?? null,
      avatar: p.avatar ?? null,
    };
  }
  const obj = (data ?? {}) as any;
  const base = obj.profile ?? obj;
  return {
    user_id:
      typeof base.user_id === "number"
        ? base.user_id
        : typeof obj.id === "number"
        ? obj.id
        : typeof base.user === "number"
        ? base.user
        : typeof base.user?.id === "number"
        ? base.user.id
        : undefined,
    display_name: String(base.display_name ?? base.displayName ?? base.username ?? "User"),
    country_of_origin: emptyToNull(base.country_of_origin),
    current_city: emptyToNull(base.current_city),
    profession: emptyToNull(base.profession),
    languages: toStringArray(base.languages),
    bio: emptyToNull(base.bio),
    last_active_at: base.last_active_at ?? null,
    avatar: base.avatar ?? null,
  };
}
function normalizeProfileGeneric(data: unknown) {
  const obj = data as any;
  const base = obj?.profile ?? obj;
  return {
    user_id:
      typeof base.user_id === "number"
        ? base.user_id
        : typeof obj?.id === "number"
        ? obj.id
        : typeof base.user === "number"
        ? base.user
        : typeof base.user?.id === "number"
        ? base.user.id
        : undefined,
    display_name: String(base.display_name ?? base.displayName ?? base.username ?? "User"),
    country_of_origin: emptyToNull(base.country_of_origin),
    current_city: emptyToNull(base.current_city),
    profession: emptyToNull(base.profession),
    languages: toStringArray(base.languages),
    bio: emptyToNull(base.bio),
    last_active_at: base.last_active_at ?? null,
    avatar: base.avatar ?? null,
  };
}

/* ---------- Auth ---------- */
export async function register(body: RegisterBody) {
  const { data } = await api.post("/api/auth/register/", body);
  return data;
}
export async function login(body: { username: string; password: string }) {
  const { data } = await api.post("/api/auth/login/", body);
  return expect(Tokens, data, "login");
}
export async function logout(refresh: string) {
  const { data } = await api.post("/api/auth/logout/", { refresh });
  return data;
}
export async function authMe() {
  const { data } = await api.get("/api/auth/me/");
  return data; // { id, username, email, profile:{...} }
}

/* ---------- Profiles ---------- */
export async function me() {
  const { data } = await api.get("/api/profiles/me/");
  const normalized = normalizeProfileFromMe(data);
  return expect(ProfileLoose, normalized, "me");
}
export async function updateMe(body: any) {
  const { data } = await api.patch("/api/profiles/me/", body);
  const normalized = normalizeProfileGeneric(data);
  return expect(ProfileLoose, normalized, "updateMe");
}
export async function updateMeMultipart(form: FormData) {
  const config: AxiosRequestConfig = { headers: { "Content-Type": "multipart/form-data" } };
  const { data } = await api.patch("/api/profiles/me/", form, config);
  const normalized = normalizeProfileGeneric(data);
  return expect(ProfileLoose, normalized, "updateMeMultipart");
}
export async function listProfiles(params: Record<string, any>) {
  const { data } = await api.get("/api/profiles/", { params });
  const P = Paginated(Profile);
  const paged = P.safeParse(data);
  if (paged.success) return paged.data.results;

  if (Array.isArray(data)) {
    const normalized = data.map((item) => normalizeProfileGeneric(item));
    const arr = z.array(Profile).safeParse(normalized);
    if (arr.success) return arr.data;
  }
  console.log("[listProfiles] schema error; data:", data);
  throw new Error("Unexpected profiles list response from server.");
}
export async function profileDetail(userId: number) {
  const { data } = await api.get(`/api/profiles/${userId}/`);
  const normalized = normalizeProfileGeneric(data);
  return expect(Profile, normalized, "profileDetail");
}

/* ---------- Messaging ---------- */
export async function conversations() {
  const { data } = await api.get("/api/conversations/");
  if (data && Array.isArray(data.results)) return data.results;
  if (Array.isArray(data)) return data;
  console.log("[conversations] unexpected shape:", data);
  return [];
}
export async function listMessages(cid: string, page?: number) {
  const { data } = await api.get(`/api/conversations/${cid}/messages/`, { params: { page } });
  const P = Paginated(Message);
  const paged = P.safeParse(data);
  if (paged.success) return paged.data.results;
  const arr = z.array(Message).safeParse(data);
  if (arr.success) return arr.data;
  console.log("[listMessages] schema error", (paged as any).error?.issues ?? [], "data:", data);
  throw new Error("Unexpected messages response from server.");
}
export async function sendMessage(cid: string, body: string) {
  const { data } = await api.post(`/api/conversations/${cid}/messages/`, { body });
  return expect(Message, data, "sendMessage");
}
export async function markRead(cid: string) {
  const { data } = await api.post(`/api/conversations/${cid}/read/`);
  return expect(z.object({ updated: z.number() }), data, "markRead").updated;
}
export async function startConversation(user_id: number) {
  const { data } = await api.post("/api/conversations/", { user_id });
  return expect(Conversation, data, "startConversation");
}

/* ---------- Blocks / Reports ---------- */
export async function listBlocked() {
  const { data } = await api.get("/api/blocks/");
  return data; // already in usable shape
}
export async function blockUser(user_id: number) {
  const { data } = await api.post("/api/blocks/", { user_id });
  return data;
}
export async function unblockUser(user_id: number) {
  const { data } = await api.delete(`/api/blocks/${user_id}/`);
  return data;
}
export async function reportUser(user_id: number, reason: string, details?: string) {
  const { data } = await api.post("/api/reports/", { reported_user_id: user_id, reason, details });
  return data;
}

/* ---------- Push Notifications ---------- */
export async function registerPushToken(token: string) {
  const { data } = await api.post("/api/auth/push-token/", { token });
  return data;
}

/* ---------- Password reset ---------- */
export async function requestReset(email: string) {
  const { data } = await api.post("/api/auth/password/reset/", { email });
  return data;
}
export async function confirmReset(uid: string, token: string, new_password: string) {
  const { data } = await api.post("/api/auth/password/reset/confirm/", { uid, token, new_password });
  return data;
}