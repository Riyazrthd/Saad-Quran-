import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { notifyAdmins } from "@/lib/notifications";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  whatsapp: z.string().trim().max(30).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(2000),
  website: z.string().max(0).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry fields" },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("enquiries")
      .insert({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        whatsapp: parsed.data.whatsapp || null,
        country: parsed.data.country || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: "new",
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to save enquiry." },
        { status: 500 }
      );
    }

    await notifyAdmins({
      title: "New Contact Enquiry",
      message: `${parsed.data.name}: ${parsed.data.subject}`,
      type: "enquiry",
      link: "/admin",
    });

    return NextResponse.json({ success: true, id: data.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing enquiry." },
      { status: 500 }
    );
  }
}
