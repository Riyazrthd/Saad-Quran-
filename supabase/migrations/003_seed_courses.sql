-- ==============================================================================
-- SAAD QURAN ACADEMY - 003 SEED COURSES & DEFAULT SETTINGS
-- ==============================================================================

INSERT INTO public.courses (
  id, slug, title, title_arabic, category, short_description, description,
  suitable_age_group, learning_level, syllabus, learning_objectives,
  expected_duration, class_frequency, teacher_eligibility,
  monthly_fee_usd, monthly_fee_inr, is_active, display_order
) VALUES
(
  '11111111-1111-1111-1111-111111111101',
  'noorani-qaida',
  'Noorani Qaida',
  'القاعدة النورانية',
  'Foundational Reading',
  'Structured Arabic alphabet, letter recognition, Harakat, and foundational pronunciation for beginners of all ages.',
  'Noorani Qaida is the essential stepping stone for reading the Holy Quran accurately. Students learn the Arabic alphabet in isolated and joined forms, short and long vowels (Harakat & Madd), Sukoon, Tashdeed, and Tanween with proper Makharij under 1-on-1 teacher guidance.',
  'Ages 4+ (Children & Adult Beginners)',
  'Beginner',
  '[{"module":"Module 1: Arabic Alphabet & Makharij","topics":["Individual Arabic letters","Articulation points","Joined letter forms"]},{"module":"Module 2: Vowels & Harakat","topics":["Fatha, Kasra, Damma","Tanween","Maddah & Leen"]},{"module":"Module 3: Connecting Words","topics":["Sukoon & Qalqalah","Tashdeed & Ghunnah","Short Quranic verses"]}]'::jsonb,
  ARRAY['Recognize and pronounce all 28 Arabic letters accurately','Read joined Arabic words smoothly','Apply foundational vowel rules','Transition into independent Mushaf reading'],
  '3 to 6 months',
  '3 to 5 classes per week (30 mins)',
  'Qualified male & female Qaida and Tajweed specialists',
  45, 1800, TRUE, 1
),
(
  '11111111-1111-1111-1111-111111111102',
  'quran-reading',
  'Quran Reading (Nazra)',
  'قراءة القرآن الكريم',
  'Quran Recitation',
  'Build fluency, confidence, and accuracy in reading the complete Holy Quran from Surah Al-Fatihah to Surah An-Nas.',
  'Designed for students who have completed Noorani Qaida or already know basic Arabic letters. Our 1-on-1 Nazra program helps learners read the Holy Quran fluently, correcting common pronunciation mistakes and building a lifelong daily connection with the Book of Allah.',
  'Ages 6+ (Children, Teens & Adults)',
  'Elementary to Intermediate',
  '[{"module":"Module 1: Juz Amma Fluency","topics":["Guided recitation of Juz 30","Stopping rules (Waqf)"]},{"module":"Module 2: Progressive Mushaf Reading","topics":["Guided reading Juz 1-29","Practical Tajweed application"]}]'::jsonb,
  ARRAY['Read the Holy Quran fluently from the Mushaf','Observe proper stopping signs','Avoid major pronunciation errors'],
  '8 to 14 months',
  '3 to 5 classes per week (30 mins)',
  'Certified Qaris and Huffaz (Male & Female)',
  50, 2000, TRUE, 2
),
(
  '11111111-1111-1111-1111-111111111103',
  'quran-with-tajweed',
  'Quran with Tajweed',
  'القرآن الكريم بالتجويد',
  'Tajweed Mastery',
  'Master the science of Tajweed—Makharij, Sifaat, Noon & Meem Sakinah, and Madd—to recite as the Quran was revealed.',
  'Combines theoretical Tajweed rules with intensive live practical application and real-time teacher correction.',
  'Ages 8+ (Youth & Adults)',
  'Intermediate to Advanced',
  '[{"module":"Module 1: Makharij & Sifaat","topics":["17 articulation points","Letter characteristics","Tafkheem & Tarqeeq"]},{"module":"Module 2: Noon & Meem Rules","topics":["Izhar, Idgham, Iqlab, Ikhfa","Ahkam al-Madd"]}]'::jsonb,
  ARRAY['Eliminate subtle recitation errors','Explain and apply core Tajweed rules','Recite with balanced rhythm and clarity'],
  '6 to 12 months',
  '3 to 5 classes per week (30-45 mins)',
  'Ijazah-holding or certified Tajweed instructors',
  55, 2200, TRUE, 3
),
(
  '11111111-1111-1111-1111-111111111104',
  'hifz-ul-quran',
  'Hifz-ul-Quran',
  'حفظ القرآن الكريم',
  'Memorization',
  'Structured Quran memorization (Full Quran or Selected Surahs) with daily Sabaq, Sabqi, and Manzil revision cycles.',
  'Uses a proven 3-tier retention methodology: Sabaq (new lesson), Sabqi (recent revision), and Manzil (long-term retention).',
  'Ages 6+ (Dedicated Children & Adults)',
  'Intermediate (Fluent Reading Required)',
  '[{"module":"Track A: Juz Amma & Selected Surahs","topics":["Juz 30 memorization","Surah Al-Kahf, Yaseen, Al-Mulk"]},{"module":"Track B: Complete Quran Hifz","topics":["Daily Sabaq, Sabqi, Manzil","Mutashabihat mastery"]}]'::jsonb,
  ARRAY['Memorize accurately with Tajweed','Maintain long-term retention','Build focus and spiritual discipline'],
  '6 months (Juz Amma) to 3+ years (Full Hifz)',
  '5 classes per week (45-60 mins)',
  'Experienced Huffaz with Hifz pedagogy training',
  75, 3000, TRUE, 4
),
(
  '11111111-1111-1111-1111-111111111105',
  'quran-translation-and-understanding',
  'Quran Translation & Understanding',
  'ترجمة وتفسير القرآن',
  'Understanding & Tafseer',
  'Understand the message of Allah through word-by-word translation, Quranic vocabulary, and authentic Tafseer insights.',
  'Covers high-frequency Quranic Arabic vocabulary, accurate translation, historical context, and practical life lessons from authentic Tafseer.',
  'Ages 12+ (Teens & Adults)',
  'All Levels',
  '[{"module":"Module 1: Quranic Vocabulary","topics":["Common root words","Salah verses word-for-word"]},{"module":"Module 2: Selected Surahs Tafseer","topics":["Juz Amma themes","Surah Luqman & Hujurat"]}]'::jsonb,
  ARRAY['Understand verses recited in daily Salah','Build Quranic Arabic vocabulary','Apply Quranic guidance to daily life'],
  '6 to 12 months',
  '2 to 3 classes per week (45 mins)',
  'Islamic Studies & Arabic graduates',
  55, 2200, TRUE, 5
),
(
  '11111111-1111-1111-1111-111111111106',
  'islamic-studies',
  'Islamic Studies',
  'الدراسات الإسلامية',
  'Islamic Foundations',
  'Age-appropriate Aqeedah, Seerah of the Prophet (PBUH), Fiqh of Salah & Wudu, and Islamic character for global learners.',
  'Comprehensive Islamic education covering Six Articles of Faith, Five Pillars, Wudu and Salah, Seerah, and stories of the Prophets.',
  'Ages 5 to 17 (Tailored by Age Group)',
  'Beginner to Intermediate',
  '[{"module":"Module 1: Aqeedah & Pillars","topics":["Articles of Faith","Five Pillars of Islam"]},{"module":"Module 2: Practical Fiqh & Seerah","topics":["Step-by-step Wudu & Salah","Life of Prophet Muhammad (PBUH)"]}]'::jsonb,
  ARRAY['Perform Wudu and Salah with confidence','Develop love for Allah and His Messenger','Practice Islamic values daily'],
  'Ongoing / 12-month structured curriculum',
  '2 to 3 classes per week (30-45 mins)',
  'Qualified Islamic Studies educators',
  45, 1800, TRUE, 6
),
(
  '11111111-1111-1111-1111-111111111107',
  'daily-duas-and-islamic-manners',
  'Daily Duas & Islamic Manners',
  'الأدعية اليومية والآداب الإسلامية',
  'Character & Sunnah',
  'Authentic Masnoon Duas from Hisn al-Muslim alongside Prophetic Adab (manners) for children and families.',
  'Students memorize authentic daily Duas with meanings, combined with practical Islamic manners—respecting parents, truthfulness, and gratitude.',
  'Ages 4 to 14',
  'Beginner',
  '[{"module":"Module 1: Morning & Home Duas","topics":["Waking, sleeping, eating Duas","Home & Masjid Duas"]},{"module":"Module 2: Prophetic Adab","topics":["Honoring parents","Truthfulness and kindness"]}]'::jsonb,
  ARRAY['Memorize 25+ authentic daily Masnoon Duas','Build Sunnah habits throughout the day','Cultivate gentle Islamic character'],
  '3 to 6 months',
  '2 to 3 classes per week (30 mins)',
  'Child-friendly male & female Islamic educators',
  40, 1500, TRUE, 7
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.academy_settings (key, value) VALUES
  ('general', '{"academy_name":"Saad Quran Academy","tagline":"Your Time. Your Pace. Your Quran Journey.","message":"Secure Your Dunya & Akhirah.","support_email":"admissions@saadquranacademy.com","whatsapp_number":"+919999999999","auto_record_minors":false}'::jsonb),
  ('payments', '{"razorpay_enabled":false,"stripe_enabled":false,"default_currency":"USD","india_currency":"INR"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
