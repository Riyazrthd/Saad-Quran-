import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmailNotification({ to, subject, html }: EmailPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM || "Saad Quran Academy <admissions@saadquranacademy.com>";

  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    return { sent: res.ok, status: res.status };
  } catch (err) {
    console.error("Email send error:", err);
    return { sent: false };
  }
}

export async function createInAppNotification(params: {
  userId: string;
  title: string;
  message: string;
  type?: string;
  link?: string;
}) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const admin = createAdminClient();
    await admin.from("notifications").insert({
      user_id: params.userId,
      title: params.title,
      message: params.message,
      type: params.type || "general",
      link: params.link || null,
      channel: "in_app",
    });
  } catch (err) {
    console.error("Failed to create in-app notification:", err);
  }
}

export async function notifyAdmins(params: {
  title: string;
  message: string;
  type?: string;
  link?: string;
}) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const admin = createAdminClient();
    const { data: admins } = await admin
      .from("profiles")
      .select("id")
      .eq("role", "super_admin");

    if (admins && admins.length > 0) {
      const rows = admins.map((a) => ({
        user_id: a.id,
        title: params.title,
        message: params.message,
        type: params.type || "admin_alert",
        link: params.link || "/admin",
        channel: "in_app",
      }));
      await admin.from("notifications").insert(rows);
    }
  } catch (err) {
    console.error("Failed to notify admins:", err);
  }
}
