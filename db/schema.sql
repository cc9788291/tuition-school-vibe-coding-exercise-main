CREATE TABLE IF NOT EXISTS classes (
  class_id TEXT PRIMARY KEY,
  class_code TEXT UNIQUE NOT NULL,
  class_name TEXT NOT NULL,
  subjects TEXT,
  schedule_days TEXT,
  schedule_time TEXT,
  room TEXT,
  teacher_id TEXT,
  status TEXT NOT NULL DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS teachers (
  teacher_id TEXT PRIMARY KEY,
  teacher_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  subject_specialty TEXT,
  class_id TEXT,
  join_date DATE,
  status TEXT NOT NULL DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS students (
  student_id TEXT PRIMARY KEY,
  student_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  gender TEXT,
  age INTEGER,
  class_id TEXT NOT NULL,
  guardian_name TEXT,
  guardian_phone TEXT,
  guardian_email TEXT,
  enrolment_date DATE,
  status TEXT NOT NULL DEFAULT 'Active'
);

CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes (teacher_id);
CREATE INDEX IF NOT EXISTS idx_teachers_class_id ON teachers (class_id);
CREATE INDEX IF NOT EXISTS idx_students_class_id ON students (class_id);

ALTER TABLE classes ADD CONSTRAINT classes_teacher_fk
  FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id) ON DELETE SET NULL;

ALTER TABLE teachers ADD CONSTRAINT teachers_class_fk
  FOREIGN KEY (class_id) REFERENCES classes (class_id) ON DELETE SET NULL;

ALTER TABLE students ADD CONSTRAINT students_class_fk
  FOREIGN KEY (class_id) REFERENCES classes (class_id) ON DELETE RESTRICT;
