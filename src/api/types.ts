import { z } from "zod";

/* ---------- helpers ---------- */
const asNullableUrl = z
  .union([z.string().url(), z.literal(""), z.null(), z.undefined()])
  .transform((v) => (v === "" || v === undefined ? null : v));

const asStringArray = z
  .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === "string") {
      return v.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
  });

/* ---------- user mini ---------- */
export const UserMini = z.object({
  id: z.number(),
  username: z.string(),
  display_name: z.string().optional(),
  avatar: asNullableUrl.optional(),
}).passthrough();

/* ---------- profile ---------- */
const ProfileCore = z.object({
  display_name: z.string(),
  country_of_origin: z.string().nullable().optional(),
  current_city: z.string().nullable().optional(),
  profession: z.string().nullable().optional(),
  languages: asStringArray,
  bio: z.string().nullable().optional(),
  last_active_at: z.string().nullable().optional(),
  avatar: asNullableUrl,
}).passthrough();

const ProfileWithRootUser = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().email(),
  profile: ProfileCore,
}).transform((root) => ({
  user_id: root.id,
  ...root.profile,
}));

const ProfileWithProfileOnly = ProfileCore.transform((p) => ({
  user_id: 0, // will be set by consumer if needed
  ...p,
}));

export const Profile = z.union([ProfileWithRootUser, ProfileWithProfileOnly]);

/* ---------- conversation ---------- */
export const Conversation = z.object({
  id: z.string(),
  other_user: UserMini,
  created_at: z.string(),
  last_message_at: z.string().nullable(),
  unread_count: z.number(),
  last_message_preview: z.string().nullable().optional(),
}).passthrough();

/* ---------- message ---------- */
export const Message = z.object({
  id: z.string(),
  sender: UserMini.nullable().optional(),
  body: z.string(),
  created_at: z.string(),
  is_read: z.boolean(),
  read_at: z.string().nullable(),
}).passthrough();

/* ---------- pagination ---------- */
export const Paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    count: z.number(),
    next: z.string().nullable(),
    previous: z.string().nullable(),
    results: z.array(item),
  }).passthrough();