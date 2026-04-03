/*
  # إنشاء قاعدة بيانات المنصة التعليمية
  
  ## الجداول الجديدة
  
  ### 1. `stages` - المراحل الدراسية
    - `id` (uuid, primary key)
    - `name` (text) - اسم المرحلة (ابتدائي، إعدادي، ثانوي)
    - `name_ar` (text) - الاسم بالعربية
    - `order` (integer) - ترتيب المرحلة
    - `created_at` (timestamp)
  
  ### 2. `years` - السنوات الدراسية
    - `id` (uuid, primary key)
    - `stage_id` (uuid, foreign key) - المرحلة التابعة لها
    - `year_number` (integer) - رقم السنة (1-6)
    - `name` (text) - اسم السنة
    - `name_ar` (text) - الاسم بالعربية
    - `created_at` (timestamp)
  
  ### 3. `terms` - الترمات الدراسية
    - `id` (uuid, primary key)
    - `year_id` (uuid, foreign key) - السنة التابعة لها
    - `term_number` (integer) - رقم الترم (1, 2, أو 0 للسنة كاملة)
    - `name` (text) - اسم الترم
    - `name_ar` (text) - الاسم بالعربية
    - `price` (decimal) - سعر الترم
    - `created_at` (timestamp)
  
  ### 4. `lectures` - المحاضرات
    - `id` (uuid, primary key)
    - `term_id` (uuid, foreign key) - الترم التابع له
    - `title` (text) - عنوان المحاضرة
    - `description` (text) - وصف المحاضرة
    - `youtube_url` (text) - رابط الفيديو على يوتيوب
    - `order` (integer) - ترتيب المحاضرة
    - `created_at` (timestamp)
  
  ### 5. `payments` - المدفوعات
    - `id` (uuid, primary key)
    - `user_id` (uuid, foreign key) - الطالب
    - `term_id` (uuid, foreign key) - الترم المدفوع
    - `amount` (decimal) - المبلغ المدفوع
    - `payment_date` (timestamp) - تاريخ الدفع
    - `status` (text) - حالة الدفع (completed, pending, failed)
    - `created_at` (timestamp)
  
  ### 6. `user_profiles` - معلومات المستخدمين
    - `id` (uuid, primary key, foreign key to auth.users)
    - `full_name` (text) - الاسم الكامل
    - `phone` (text) - رقم الهاتف
    - `created_at` (timestamp)
  
  ## الأمان (RLS)
  - تفعيل RLS على جميع الجداول
  - سياسات محددة للقراءة والكتابة
*/

-- إنشاء جدول المراحل الدراسية
CREATE TABLE IF NOT EXISTS stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_ar text NOT NULL,
  order_number integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول السنوات الدراسية
CREATE TABLE IF NOT EXISTS years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_id uuid NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
  year_number integer NOT NULL,
  name text NOT NULL,
  name_ar text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول الترمات الدراسية
CREATE TABLE IF NOT EXISTS terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year_id uuid NOT NULL REFERENCES years(id) ON DELETE CASCADE,
  term_number integer NOT NULL,
  name text NOT NULL,
  name_ar text NOT NULL,
  price decimal(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول المحاضرات
CREATE TABLE IF NOT EXISTS lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term_id uuid NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  youtube_url text NOT NULL,
  order_number integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- إنشاء جدول المدفوعات
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  term_id uuid NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  payment_date timestamptz DEFAULT now(),
  status text NOT NULL DEFAULT 'completed',
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, term_id)
);

-- إنشاء جدول معلومات المستخدمين
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- تفعيل RLS على جميع الجداول
ALTER TABLE stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE years ENABLE ROW LEVEL SECURITY;
ALTER TABLE terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان للمراحل (الكل يستطيع القراءة)
CREATE POLICY "Everyone can view stages"
  ON stages FOR SELECT
  TO authenticated
  USING (true);

-- سياسات الأمان للسنوات (الكل يستطيع القراءة)
CREATE POLICY "Everyone can view years"
  ON years FOR SELECT
  TO authenticated
  USING (true);

-- سياسات الأمان للترمات (الكل يستطيع القراءة)
CREATE POLICY "Everyone can view terms"
  ON terms FOR SELECT
  TO authenticated
  USING (true);

-- سياسات الأمان للمحاضرات (فقط من دفع)
CREATE POLICY "Users can view lectures if paid"
  ON lectures FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payments
      WHERE payments.user_id = auth.uid()
      AND payments.term_id = lectures.term_id
      AND payments.status = 'completed'
    )
  );

-- سياسات الأمان للمدفوعات (كل مستخدم يرى مدفوعاته فقط)
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- سياسات الأمان لمعلومات المستخدمين
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- إضافة فهارس لتحسين الأداء
CREATE INDEX IF NOT EXISTS idx_years_stage_id ON years(stage_id);
CREATE INDEX IF NOT EXISTS idx_terms_year_id ON terms(year_id);
CREATE INDEX IF NOT EXISTS idx_lectures_term_id ON lectures(term_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_term_id ON payments(term_id);
