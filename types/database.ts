export type UserRole = "super_admin" | "teacher" | "student" | "parent";

export type TeacherGenderPreference = "male" | "female" | "no_preference";

export type TrialStatus = "pending" | "scheduled" | "completed" | "enrolled" | "cancelled";

export type EnrollmentStatus = "pending" | "active" | "paused" | "completed" | "cancelled";

export type ClassStatus = "scheduled" | "in_progress" | "completed" | "cancelled" | "rescheduled";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type HomeworkStatus = "assigned" | "submitted" | "reviewed";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "overdue";

export type LeaveStatus = "pending" | "approved" | "rejected";

export type MeetingProvider = "zoom" | "google_meet" | "custom";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  whatsapp?: string | null;
  country?: string | null;
  timezone: string;
  role: UserRole;
  gender?: "male" | "female" | null;
  avatar_url?: string | null;
  account_status: "active" | "suspended" | "pending_deletion";
  created_at: string;
  updated_at: string;
}

export interface Guardian {
  id: string;
  profile_id: string;
  relationship: string;
  emergency_contact?: string | null;
  consent_signed: boolean;
  consent_signed_at?: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Student {
  id: string;
  profile_id: string;
  guardian_id?: string | null;
  date_of_birth?: string | null;
  age?: number | null;
  gender?: "male" | "female" | null;
  learning_level: string;
  timezone: string;
  preferred_language: string;
  is_minor: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  guardian?: Guardian;
}

export interface Teacher {
  id: string;
  profile_id: string;
  gender: "male" | "female";
  qualifications?: string | null;
  experience_years?: number | null;
  bio?: string | null;
  languages: string[];
  specializations: string[];
  available_days: string[];
  available_slots: Record<string, string[]>;
  timezone: string;
  hourly_rate?: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface CourseSyllabusModule {
  module: string;
  topics: string[];
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  title_arabic?: string | null;
  category: string;
  short_description: string;
  description: string;
  suitable_age_group: string;
  learning_level: string;
  syllabus: CourseSyllabusModule[];
  learning_objectives: string[];
  expected_duration: string;
  class_frequency: string;
  teacher_eligibility: string;
  monthly_fee_usd: number;
  monthly_fee_inr: number;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface TrialBooking {
  id: string;
  enquiry_code: string;
  parent_name?: string | null;
  student_name: string;
  student_age: number;
  country: string;
  email: string;
  whatsapp: string;
  preferred_course_id?: string | null;
  preferred_course_name: string;
  preferred_teacher_gender: TeacherGenderPreference;
  preferred_days: string[];
  preferred_time_slot: string;
  timezone: string;
  previous_experience?: string | null;
  message?: string | null;
  guardian_consent: boolean;
  status: TrialStatus;
  assigned_teacher_id?: string | null;
  scheduled_at_utc?: string | null;
  meeting_link?: string | null;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
  assigned_teacher?: Teacher;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  teacher_id?: string | null;
  status: EnrollmentStatus;
  start_date?: string | null;
  classes_per_week: number;
  preferred_timezone: string;
  monthly_fee: number;
  currency: string;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  student?: Student;
  course?: Course;
  teacher?: Teacher;
}

export interface Schedule {
  id: string;
  enrollment_id: string;
  student_id: string;
  teacher_id: string;
  course_id: string;
  day_of_week: number;
  start_time_local: string;
  duration_minutes: number;
  timezone: string;
  meeting_provider: MeetingProvider;
  meeting_link?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClassSession {
  id: string;
  schedule_id?: string | null;
  enrollment_id?: string | null;
  student_id: string;
  teacher_id: string;
  course_id: string;
  title: string;
  scheduled_start_utc: string;
  scheduled_end_utc: string;
  student_timezone: string;
  teacher_timezone: string;
  meeting_provider: MeetingProvider;
  meeting_link?: string | null;
  status: ClassStatus;
  reschedule_reason?: string | null;
  auto_record: boolean;
  created_at: string;
  updated_at: string;
  student?: Student;
  teacher?: Teacher;
  course?: Course;
}

export interface AttendanceRecord {
  id: string;
  class_id: string;
  student_id: string;
  teacher_id: string;
  status: AttendanceStatus;
  notes?: string | null;
  marked_by: string;
  marked_at: string;
  created_at: string;
  updated_at: string;
  class_session?: ClassSession;
  student?: Student;
}

export interface ProgressReport {
  id: string;
  student_id: string;
  teacher_id: string;
  course_id: string;
  class_id?: string | null;
  report_date: string;
  surah_or_lesson: string;
  ayah_range?: string | null;
  tajweed_score?: number | null;
  memorization_score?: number | null;
  fluency_score?: number | null;
  remarks?: string | null;
  created_at: string;
  updated_at: string;
  course?: Course;
  student?: Student;
  teacher?: Teacher;
}

export interface HomeworkItem {
  id: string;
  student_id: string;
  teacher_id: string;
  course_id: string;
  class_id?: string | null;
  title: string;
  description: string;
  due_date: string;
  status: HomeworkStatus;
  student_submission_notes?: string | null;
  teacher_feedback?: string | null;
  grade?: string | null;
  created_at: string;
  updated_at: string;
  course?: Course;
  student?: Student;
}

export interface PaymentRecord {
  id: string;
  student_id: string;
  guardian_id?: string | null;
  enrollment_id?: string | null;
  invoice_number: string;
  amount: number;
  currency: string;
  provider: "razorpay" | "stripe" | "manual";
  provider_order_id?: string | null;
  provider_payment_id?: string | null;
  status: PaymentStatus;
  billing_period_start?: string | null;
  billing_period_end?: string | null;
  due_date?: string | null;
  paid_at?: string | null;
  receipt_url?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  student?: Student;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  is_read: boolean;
  channel: string;
  created_at: string;
}

export interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  whatsapp?: string | null;
  country?: string | null;
  subject: string;
  message: string;
  status: "new" | "in_review" | "replied" | "closed";
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeacherLeave {
  id: string;
  teacher_id: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: LeaveStatus;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
  teacher?: Teacher;
}
