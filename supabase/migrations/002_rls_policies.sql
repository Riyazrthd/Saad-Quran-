-- ==============================================================================
-- SAAD QURAN ACADEMY - 002 ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Helper functions (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(public.get_my_role() = 'super_admin', FALSE);
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_teacher_id()
RETURNS UUID AS $$
  SELECT id FROM public.teachers WHERE profile_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_student_id()
RETURNS UUID AS $$
  SELECT id FROM public.students WHERE profile_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_guardian_id()
RETURNS UUID AS $$
  SELECT id FROM public.guardians WHERE profile_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_teacher_of_student(target_student_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.enrollments
    WHERE student_id = target_student_id
      AND teacher_id = public.get_my_teacher_id()
      AND status IN ('active', 'pending', 'paused')
  )
  OR EXISTS (
    SELECT 1 FROM public.classes
    WHERE student_id = target_student_id
      AND teacher_id = public.get_my_teacher_id()
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- PROFILES
-- ------------------------------------------------------------------------------
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (
    id = auth.uid()
    OR public.is_admin()
    OR (public.get_my_role() = 'teacher' AND id IN (
      SELECT s.profile_id FROM public.students s WHERE public.is_teacher_of_student(s.id)
    ))
    OR (public.get_my_role() IN ('student', 'parent') AND id IN (
      SELECT t.profile_id FROM public.teachers t WHERE t.is_active = TRUE
    ))
  );

CREATE POLICY "profiles_update_own_safe" ON public.profiles
  FOR UPDATE USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin() OR (
      id = auth.uid()
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

-- ------------------------------------------------------------------------------
-- GUARDIANS
-- ------------------------------------------------------------------------------
CREATE POLICY "guardians_select_own_or_admin" ON public.guardians
  FOR SELECT USING (profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "guardians_update_own_or_admin" ON public.guardians
  FOR UPDATE USING (profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "guardians_insert_admin" ON public.guardians
  FOR INSERT WITH CHECK (public.is_admin() OR profile_id = auth.uid());

-- ------------------------------------------------------------------------------
-- STUDENTS
-- ------------------------------------------------------------------------------
CREATE POLICY "students_select_scoped" ON public.students
  FOR SELECT USING (
    profile_id = auth.uid()
    OR guardian_id = public.get_my_guardian_id()
    OR public.is_admin()
    OR public.is_teacher_of_student(id)
  );

CREATE POLICY "students_update_scoped" ON public.students
  FOR UPDATE USING (
    profile_id = auth.uid()
    OR guardian_id = public.get_my_guardian_id()
    OR public.is_admin()
  );

CREATE POLICY "students_insert_scoped" ON public.students
  FOR INSERT WITH CHECK (
    public.is_admin() OR guardian_id = public.get_my_guardian_id() OR profile_id = auth.uid()
  );

-- ------------------------------------------------------------------------------
-- TEACHERS
-- ------------------------------------------------------------------------------
-- Public & authenticated users can view active teachers (non-sensitive profile info)
CREATE POLICY "teachers_select_public_active" ON public.teachers
  FOR SELECT USING (is_active = TRUE OR profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "teachers_update_own_or_admin" ON public.teachers
  FOR UPDATE USING (profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "teachers_admin_insert_delete" ON public.teachers
  FOR ALL USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- COURSES
-- ------------------------------------------------------------------------------
CREATE POLICY "courses_public_read" ON public.courses
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "courses_admin_manage" ON public.courses
  FOR ALL USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- ENROLLMENTS
-- ------------------------------------------------------------------------------
CREATE POLICY "enrollments_select_scoped" ON public.enrollments
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
    OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "enrollments_admin_manage" ON public.enrollments
  FOR ALL USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- TRIAL BOOKINGS (Public insert allowed via API / validated, Admin manages)
-- ------------------------------------------------------------------------------
CREATE POLICY "trial_bookings_public_insert" ON public.trial_bookings
  FOR INSERT WITH CHECK (
    guardian_consent = TRUE
    AND char_length(student_name) >= 2
    AND char_length(email) >= 5
  );

CREATE POLICY "trial_bookings_admin_or_assigned_teacher" ON public.trial_bookings
  FOR SELECT USING (
    public.is_admin()
    OR assigned_teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "trial_bookings_admin_update_delete" ON public.trial_bookings
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "trial_bookings_admin_delete" ON public.trial_bookings
  FOR DELETE USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- SCHEDULES & CLASSES
-- ------------------------------------------------------------------------------
CREATE POLICY "schedules_select_scoped" ON public.schedules
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
    OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "schedules_admin_manage" ON public.schedules
  FOR ALL USING (public.is_admin());

CREATE POLICY "classes_select_scoped" ON public.classes
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
    OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "classes_admin_manage" ON public.classes
  FOR ALL USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- ATTENDANCE
-- ------------------------------------------------------------------------------
CREATE POLICY "attendance_select_scoped" ON public.attendance
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
    OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "attendance_teacher_insert_update" ON public.attendance
  FOR INSERT WITH CHECK (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "attendance_teacher_update" ON public.attendance
  FOR UPDATE USING (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

-- ------------------------------------------------------------------------------
-- PROGRESS REPORTS
-- ------------------------------------------------------------------------------
CREATE POLICY "progress_select_scoped" ON public.progress_reports
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
    OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "progress_teacher_write" ON public.progress_reports
  FOR INSERT WITH CHECK (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "progress_teacher_update" ON public.progress_reports
  FOR UPDATE USING (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

-- ------------------------------------------------------------------------------
-- HOMEWORK
-- ------------------------------------------------------------------------------
CREATE POLICY "homework_select_scoped" ON public.homework
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
    OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "homework_teacher_insert" ON public.homework
  FOR INSERT WITH CHECK (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "homework_update_scoped" ON public.homework
  FOR UPDATE USING (
    public.is_admin()
    OR teacher_id = public.get_my_teacher_id()
    OR student_id = public.get_my_student_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
  );

-- ------------------------------------------------------------------------------
-- PAYMENTS
-- ------------------------------------------------------------------------------
CREATE POLICY "payments_select_scoped" ON public.payments
  FOR SELECT USING (
    public.is_admin()
    OR student_id = public.get_my_student_id()
    OR guardian_id = public.get_my_guardian_id()
    OR student_id IN (SELECT id FROM public.students WHERE guardian_id = public.get_my_guardian_id())
  );

CREATE POLICY "payments_admin_manage" ON public.payments
  FOR ALL USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- NOTIFICATIONS
-- ------------------------------------------------------------------------------
CREATE POLICY "notifications_own_select_update" ON public.notifications
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "notifications_own_update" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "notifications_admin_insert" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- ENQUIRIES
-- ------------------------------------------------------------------------------
CREATE POLICY "enquiries_public_insert" ON public.enquiries
  FOR INSERT WITH CHECK (char_length(name) >= 2 AND char_length(email) >= 5);

CREATE POLICY "enquiries_admin_manage" ON public.enquiries
  FOR SELECT USING (public.is_admin());

CREATE POLICY "enquiries_admin_update" ON public.enquiries
  FOR UPDATE USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- TEACHER LEAVES
-- ------------------------------------------------------------------------------
CREATE POLICY "leaves_select_own_or_admin" ON public.teacher_leaves
  FOR SELECT USING (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "leaves_teacher_insert" ON public.teacher_leaves
  FOR INSERT WITH CHECK (
    public.is_admin() OR teacher_id = public.get_my_teacher_id()
  );

CREATE POLICY "leaves_admin_update" ON public.teacher_leaves
  FOR UPDATE USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- ACADEMY SETTINGS & WEBSITE CONTENT
-- ------------------------------------------------------------------------------
CREATE POLICY "settings_admin_all" ON public.academy_settings
  FOR ALL USING (public.is_admin());

CREATE POLICY "website_content_public_read" ON public.website_content
  FOR SELECT USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "website_content_admin_manage" ON public.website_content
  FOR ALL USING (public.is_admin());
