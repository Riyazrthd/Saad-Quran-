import type { Course } from "@/types/database";

export const CANONICAL_COURSES: Course[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    slug: "noorani-qaida",
    title: "Noorani Qaida",
    title_arabic: "القاعدة النورانية",
    category: "Foundational Reading",
    short_description:
      "Structured Arabic alphabet, letter recognition, Harakat, and foundational pronunciation for beginners of all ages.",
    description:
      "Noorani Qaida is the essential stepping stone for reading the Holy Quran accurately. Students learn the Arabic alphabet in isolated and joined forms, short and long vowels (Harakat & Madd), Sukoon, Tashdeed, and Tanween with proper Makharij (articulation points) under 1-on-1 teacher guidance.",
    suitable_age_group: "Ages 4+ (Children & Adult Beginners)",
    learning_level: "Beginner",
    syllabus: [
      {
        module: "Module 1: Arabic Alphabet & Makharij",
        topics: [
          "Individual Arabic letters (Alif to Yaa)",
          "Correct articulation points (Makharij)",
          "Compound and joined letter forms",
        ],
      },
      {
        module: "Module 2: Vowels & Harakat",
        topics: [
          "Fatha, Kasra, and Damma",
          "Tanween (Double vowels)",
          "Huroof-e-Maddah & Leen letters",
        ],
      },
      {
        module: "Module 3: Connecting Words & Quranic Fluency",
        topics: [
          "Sukoon (Jazm) and Qalqalah basics",
          "Tashdeed (Shaddah) and Ghunnah",
          "Joining full Quranic words and short verses",
        ],
      },
    ],
    learning_objectives: [
      "Recognize and pronounce all 28 Arabic letters accurately",
      "Read joined Arabic words smoothly without hesitation",
      "Apply foundational vowel and elongation rules",
      "Transition confidently into independent Mushaf reading",
    ],
    expected_duration: "3 to 6 months (depending on pace & frequency)",
    class_frequency: "3 to 5 classes per week (30 mins each)",
    teacher_eligibility: "Qualified male & female Qaida and Tajweed specialists",
    monthly_fee_usd: 45,
    monthly_fee_inr: 1800,
    is_active: true,
    display_order: 1,
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    slug: "quran-reading",
    title: "Quran Reading (Nazra)",
    title_arabic: "قراءة القرآن الكريم",
    category: "Quran Recitation",
    short_description:
      "Build fluency, confidence, and accuracy in reading the complete Holy Quran from Surah Al-Fatihah to Surah An-Nas.",
    description:
      "Designed for students who have completed Noorani Qaida or already know basic Arabic letters. Our 1-on-1 Nazra program helps learners read the Holy Quran fluently, correcting common pronunciation mistakes, improving rhythm, and cultivating a lifelong daily connection with the Book of Allah.",
    suitable_age_group: "Ages 6+ (Children, Teens & Adults)",
    learning_level: "Elementary to Intermediate",
    syllabus: [
      {
        module: "Module 1: Juz Amma Fluency",
        topics: [
          "Word-by-word guided recitation of Juz 30",
          "Stopping and pausing rules (Waqf)",
          "Correcting common letter substitutions",
        ],
      },
      {
        module: "Module 2: Progressive Mushaf Reading",
        topics: [
          "Guided reading from Juz 1 through Juz 29",
          "Building reading stamina and steady pace",
          "Practical application of basic Tajweed",
        ],
      },
      {
        module: "Module 3: Complete Khatam & Review",
        topics: [
          "Independent fluency assessments",
          "Daily Wird (recitation routine) habits",
        ],
      },
    ],
    learning_objectives: [
      "Read the Holy Quran fluently directly from the Mushaf",
      "Observe proper stopping signs (Rumuz al-Awqaf)",
      "Avoid major pronunciation errors (Lahn Jali)",
      "Complete full Quran recitation with teacher verification",
    ],
    expected_duration: "8 to 14 months",
    class_frequency: "3 to 5 classes per week (30 mins each)",
    teacher_eligibility: "Certified Qaris and Huffaz (Male & Female)",
    monthly_fee_usd: 50,
    monthly_fee_inr: 2000,
    is_active: true,
    display_order: 2,
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    slug: "quran-with-tajweed",
    title: "Quran with Tajweed",
    title_arabic: "القرآن الكريم بالتجويد",
    category: "Tajweed Mastery",
    short_description:
      "Master the science of Tajweed—Makharij, Sifaat, Noon & Meem Sakinah, and Madd—to recite as the Quran was revealed.",
    description:
      "Our Quran with Tajweed course combines theoretical rules with intensive live practical application. Students study articulation points (Makharij), characteristics of letters (Sifaat), rules of Noon Sakinah, Tanween, Meem Sakinah, Tafkheem, Tarqeeq, and all types of Madd with real-time teacher correction.",
    suitable_age_group: "Ages 8+ (Youth & Adults)",
    learning_level: "Intermediate to Advanced",
    syllabus: [
      {
        module: "Module 1: Makharij & Sifaat",
        topics: [
          "5 major areas and 17 articulation points",
          "Permanent & temporary letter characteristics",
          "Heavy (Tafkheem) and Light (Tarqeeq) letters",
        ],
      },
      {
        module: "Module 2: Noon, Meem & Laam Rules",
        topics: [
          "Izhar, Idgham, Iqlab, and Ikhfa",
          "Meem Sakinah rules and Ghunnah timing",
          "Laam in Lafz-ul-Jalalah & Shamsiyyah/Qamariyyah",
        ],
      },
      {
        module: "Module 3: Ahkam al-Madd & Practical Recitation",
        topics: [
          "Natural Madd and Secondary Madds (2, 4, 5, 6 counts)",
          "Waqf and Ibtida (Stopping and Starting)",
          "Full Surah recitation evaluation",
        ],
      },
    ],
    learning_objectives: [
      "Eliminate subtle recitation errors (Lahn Khafi)",
      "Explain and apply every core rule of Tajweed",
      "Recite with balanced rhythm, clarity, and beauty",
    ],
    expected_duration: "6 to 12 months",
    class_frequency: "3 to 5 classes per week (30–45 mins)",
    teacher_eligibility: "Ijazah-holding or certified Tajweed instructors",
    monthly_fee_usd: 55,
    monthly_fee_inr: 2200,
    is_active: true,
    display_order: 3,
  },
  {
    id: "11111111-1111-1111-1111-111111111104",
    slug: "hifz-ul-quran",
    title: "Hifz-ul-Quran",
    title_arabic: "حفظ القرآن الكريم",
    category: "Memorization",
    short_description:
      "Structured Quran memorization (Full Quran or Selected Surahs) with daily Sabaq, Sabqi, and Manzil revision cycles.",
    description:
      "Our Hifz-ul-Quran program uses a proven 3-tier retention methodology: Sabaq (new lesson), Sabqi (recent revision), and Manzil (long-term retention). Whether memorizing Juz Amma, selected Surahs, or the entire Holy Quran, each student receives a personalized pace plan and continuous tracking.",
    suitable_age_group: "Ages 6+ (Dedicated Children & Adults)",
    learning_level: "Intermediate (Fluent Reading Required)",
    syllabus: [
      {
        module: "Track A: Juz Amma & Selected Surahs",
        topics: [
          "Memorization of Juz 30 with Tajweed",
          "Surah Al-Kahf, Yaseen, Ar-Rahman, Al-Mulk",
        ],
      },
      {
        module: "Track B: Complete Quran Hifz",
        topics: [
          "Daily Sabaq (new memorization target)",
          "Daily Sabqi (last 7 days reinforcement)",
          "Daily Manzil (cumulative Juz rotation)",
        ],
      },
      {
        module: "Module 3: Mutashabihat & Dawrah",
        topics: [
          "Mastering similar verses (Mutashabihat)",
          "Full Juz oral evaluations",
        ],
      },
    ],
    learning_objectives: [
      "Memorize accurately with full Tajweed compliance",
      "Maintain strong long-term retention through structured revision",
      "Build discipline, focus, and spiritual connection",
    ],
    expected_duration: "6 months (Juz Amma) to 3+ years (Full Hifz)",
    class_frequency: "5 classes per week (45–60 mins)",
    teacher_eligibility: "Experienced Huffaz with Hifz pedagogy training",
    monthly_fee_usd: 75,
    monthly_fee_inr: 3000,
    is_active: true,
    display_order: 4,
  },
  {
    id: "11111111-1111-1111-1111-111111111105",
    slug: "quran-translation-and-understanding",
    title: "Quran Translation & Understanding",
    title_arabic: "ترجمة وتفسير القرآن",
    category: "Understanding & Tafseer",
    short_description:
      "Understand the message of Allah through word-by-word translation, Quranic vocabulary, and authentic Tafseer insights.",
    description:
      "Reciting the Quran is multiplied in beauty when we understand what Allah is saying to us. This course covers high-frequency Quranic Arabic vocabulary, accurate translation, historical context (Asbab al-Nuzul), and practical life lessons drawn from classical, authentic Tafseer.",
    suitable_age_group: "Ages 12+ (Teens & Adults)",
    learning_level: "All Levels",
    syllabus: [
      {
        module: "Module 1: Quranic Vocabulary & Grammar Basics",
        topics: [
          "Common Quranic root words and particles",
          "Understanding Salah verses word-for-word",
        ],
      },
      {
        module: "Module 2: Translation & Themes of Juz Amma",
        topics: [
          "Word-by-word translation of daily Surahs",
          "Core themes of Makkah & Madinah revelations",
        ],
      },
      {
        module: "Module 3: Selected Surahs Tafseer",
        topics: [
          "Surah Al-Fatihah, Al-Baqarah selections, Luqman, Hujurat",
          "Applying Quranic guidance to modern family & work life",
        ],
      },
    ],
    learning_objectives: [
      "Understand the meanings of verses recited in daily Salah",
      "Build a foundational Quranic Arabic vocabulary",
      "Reflect on authentic Tafseer lessons for daily character",
    ],
    expected_duration: "6 to 12 months",
    class_frequency: "2 to 3 classes per week (45 mins)",
    teacher_eligibility: "Islamic Studies & Arabic graduates",
    monthly_fee_usd: 55,
    monthly_fee_inr: 2200,
    is_active: true,
    display_order: 5,
  },
  {
    id: "11111111-1111-1111-1111-111111111106",
    slug: "islamic-studies",
    title: "Islamic Studies",
    title_arabic: "الدراسات الإسلامية",
    category: "Islamic Foundations",
    short_description:
      "Age-appropriate Aqeedah, Seerah of the Prophet (PBUH), Fiqh of Salah & Wudu, and Islamic character for global learners.",
    description:
      "A comprehensive, balanced Islamic education designed especially for children and families growing up in international environments. Covers the Six Articles of Faith, Five Pillars of Islam, step-by-step Wudu and Salah, Seerah of Prophet Muhammad (peace be upon him), and stories of the Prophets.",
    suitable_age_group: "Ages 5 to 17 (Tailored by Age Group)",
    learning_level: "Beginner to Intermediate",
    syllabus: [
      {
        module: "Module 1: Aqeedah & Pillars of Islam",
        topics: [
          "Knowing Allah, His Names, and the Articles of Faith",
          "Five Pillars of Islam explained clearly",
        ],
      },
      {
        module: "Module 2: Practical Fiqh (Worship)",
        topics: [
          "Step-by-step Wudu and Ghusl",
          "How to pray Salah accurately with meanings",
          "Fasting, Zakah, and Islamic etiquette",
        ],
      },
      {
        module: "Module 3: Seerah & Stories of the Prophets",
        topics: [
          "Life of Prophet Muhammad (peace be upon him)",
          "Lessons from Prophet Ibrahim, Musa, Isa, and Yusuf (AS)",
        ],
      },
    ],
    learning_objectives: [
      "Perform Wudu and daily Salah with confidence and understanding",
      "Develop love for Allah and His Messenger (PBUH)",
      "Practice Islamic values in school, home, and community",
    ],
    expected_duration: "Ongoing / 12-month structured curriculum",
    class_frequency: "2 to 3 classes per week (30–45 mins)",
    teacher_eligibility: "Qualified Islamic Studies educators fluent in English/Urdu",
    monthly_fee_usd: 45,
    monthly_fee_inr: 1800,
    is_active: true,
    display_order: 6,
  },
  {
    id: "11111111-1111-1111-1111-111111111107",
    slug: "daily-duas-and-islamic-manners",
    title: "Daily Duas & Islamic Manners",
    title_arabic: "الأدعية اليومية والآداب الإسلامية",
    category: "Character & Sunnah",
    short_description:
      "Authentic Masnoon Duas from Hisn al-Muslim alongside Prophetic Adab (manners) for children and families.",
    description:
      "Instill beautiful Prophetic habits early in life. Students memorize authentic daily Duas (waking up, eating, entering the home, travelling, before sleep) with their meanings, combined with practical Islamic manners—respecting parents, truthfulness, gratitude, and kindness.",
    suitable_age_group: "Ages 4 to 14",
    learning_level: "Beginner",
    syllabus: [
      {
        module: "Module 1: Morning, Evening & Home Duas",
        topics: [
          "Duas for waking up, sleeping, and leaving/entering home",
          "Duas before and after meals",
        ],
      },
      {
        module: "Module 2: Masjid, Travel & Protection Duas",
        topics: [
          "Duas for entering/leaving the Masjid",
          "Istighfar, Durood, and evening protection Adhkar",
        ],
      },
      {
        module: "Module 3: Prophetic Adab & Akhlaq",
        topics: [
          "Honoring parents and elders",
          "Truthfulness, cleanliness, and gratitude",
        ],
      },
    ],
    learning_objectives: [
      "Memorize 25+ authentic daily Masnoon Duas with translation",
      "Build natural Sunnah habits throughout the day",
      "Cultivate gentle, respectful Islamic character",
    ],
    expected_duration: "3 to 6 months",
    class_frequency: "2 to 3 classes per week (30 mins)",
    teacher_eligibility: "Child-friendly male & female Islamic educators",
    monthly_fee_usd: 40,
    monthly_fee_inr: 1500,
    is_active: true,
    display_order: 7,
  },
];

export function getCourseBySlug(slug: string): Course | undefined {
  return CANONICAL_COURSES.find((c) => c.slug === slug);
}
