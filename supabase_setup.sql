-- 1. PROFILLƏR (Müəllim və Şagird)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  full_name TEXT,
  nickname TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TESTLƏR (Müəllimlərin yaratdığı sınaqlar)
CREATE TABLE tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID REFERENCES profiles(id), -- Nullable for AI tests
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  grade TEXT,
  duration_minutes INTEGER,
  access_code TEXT UNIQUE,
  is_active BOOLEAN DEFAULT false,
  is_public BOOLEAN DEFAULT false, -- Yeni: Hamıya açıq / Kodla giriş
  metadata JSONB DEFAULT '{}'::jsonb, -- Store difficulty, testType, etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SUALLAR
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL, -- ["Var A", "Var B", "Var C", "Var D"]
  correct_index INTEGER NOT NULL,
  order_index INTEGER NOT NULL,
  explanation TEXT -- For AI-powered review
);

-- 4. İMTAHAN SESSİYALARI (Şagirdin qoşulduğu imtahan)
CREATE TABLE exam_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID REFERENCES tests(id) ON DELETE CASCADE,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  score INTEGER,
  status TEXT DEFAULT 'in_progress', -- 'in_progress', 'completed'
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- 5. ŞAGİRD CAVABLARI
CREATE TABLE student_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES exam_sessions(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  selected_index INTEGER,
  is_correct BOOLEAN,
  time_spent_seconds INTEGER DEFAULT 0
);

-- Real-time funksionallıqları yandırmaq
ALTER PUBLICATION supabase_realtime ADD TABLE exam_sessions;

-- 1. Sütunları əlavə edirik və məhdudiyyəti götürürük
ALTER TABLE tests ALTER COLUMN teacher_id DROP NOT NULL;
ALTER TABLE tests ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS explanation TEXT;

-- 2. Supabase-in bu dəyişiklikləri dərhal tanıması üçün "yeniləmə" komandası
NOTIFY pgrst, 'reload schema';
ALTER TABLE tests ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;
ALTER TABLE student_answers ADD COLUMN IF NOT EXISTS time_spent_seconds INTEGER DEFAULT 0;
-- RLS (Sətir Səviyyəsində Təhlükəsizlik) Qaydaları - Hamıya oxuma/yazma icazəsi (Test məqsədilə asanlaşdırılıb)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all actions on profiles" ON profiles FOR ALL USING (true);
CREATE POLICY "Allow all actions on tests" ON tests FOR ALL USING (true);
CREATE POLICY "Allow all actions on questions" ON questions FOR ALL USING (true);
CREATE POLICY "Allow all actions on exam_sessions" ON exam_sessions FOR ALL USING (true);
CREATE POLICY "Allow all actions on student_answers" ON student_answers FOR ALL USING (true);
