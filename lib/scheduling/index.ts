import { createAdminClient } from "@/lib/supabase/admin";

export interface ConflictCheckResult {
  hasConflict: boolean;
  reason?: string;
}

/**
 * Checks for overlapping scheduled classes for either the teacher or student,
 * and verifies the teacher is not on an approved leave during the target date.
 */
export async function checkClassConflicts(params: {
  teacherId: string;
  studentId: string;
  startUtc: string;
  endUtc: string;
  excludeClassId?: string;
}): Promise<ConflictCheckResult> {
  const admin = createAdminClient();

  // 1. Check teacher overlapping classes
  let teacherQuery = admin
    .from("classes")
    .select("id, scheduled_start_utc, scheduled_end_utc, title")
    .eq("teacher_id", params.teacherId)
    .in("status", ["scheduled", "in_progress"])
    .lt("scheduled_start_utc", params.endUtc)
    .gt("scheduled_end_utc", params.startUtc);

  if (params.excludeClassId) {
    teacherQuery = teacherQuery.neq("id", params.excludeClassId);
  }

  const { data: teacherConflicts } = await teacherQuery;
  if (teacherConflicts && teacherConflicts.length > 0) {
    return {
      hasConflict: true,
      reason: "Teacher already has an overlapping class scheduled at this time.",
    };
  }

  // 2. Check student overlapping classes
  let studentQuery = admin
    .from("classes")
    .select("id, scheduled_start_utc, scheduled_end_utc")
    .eq("student_id", params.studentId)
    .in("status", ["scheduled", "in_progress"])
    .lt("scheduled_start_utc", params.endUtc)
    .gt("scheduled_end_utc", params.startUtc);

  if (params.excludeClassId) {
    studentQuery = studentQuery.neq("id", params.excludeClassId);
  }

  const { data: studentConflicts } = await studentQuery;
  if (studentConflicts && studentConflicts.length > 0) {
    return {
      hasConflict: true,
      reason: "Student already has another class scheduled at this time.",
    };
  }

  // 3. Check teacher approved leaves
  const classDate = params.startUtc.slice(0, 10);
  const { data: leaves } = await admin
    .from("teacher_leaves")
    .select("id, start_date, end_date")
    .eq("teacher_id", params.teacherId)
    .eq("status", "approved")
    .lte("start_date", classDate)
    .gte("end_date", classDate);

  if (leaves && leaves.length > 0) {
    return {
      hasConflict: true,
      reason: "Teacher is on approved leave on this date.",
    };
  }

  return { hasConflict: false };
}
