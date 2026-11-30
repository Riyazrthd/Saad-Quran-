import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyAdmins } from "@/lib/notifications";

export async function POST() {
  try {
    const session = await getSessionContext();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("profiles")
      .update({ account_status: "pending_deletion" })
      .eq("id", session.userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await notifyAdmins({
      title: "Account Deletion Request",
      message: `${session.profile.full_name} (${session.email}) requested account deletion.`,
      type: "account_deletion",
      link: "/admin",
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
