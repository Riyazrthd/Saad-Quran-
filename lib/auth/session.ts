import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/database";
import { redirect } from "next/navigation";

export interface SessionContext {
  userId: string;
  email: string;
  profile: Profile;
}

export async function getSessionContext(): Promise<SessionContext | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  return {
    userId: user.id,
    email: user.email ?? profile.email,
    profile: profile as Profile,
  };
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionContext> {
  const ctx = await getSessionContext();
  if (!ctx) {
    redirect("/login");
  }
  if (!allowedRoles.includes(ctx.profile.role)) {
    const fallback: Record<UserRole, string> = {
      super_admin: "/admin",
      teacher: "/teacher",
      student: "/student",
      parent: "/parent",
    };
    redirect(fallback[ctx.profile.role] || "/");
  }
  return ctx;
}
