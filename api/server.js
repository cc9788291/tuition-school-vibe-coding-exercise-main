const http = require('http');
const { URL } = require('url');

const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const classes = [
  { id: 1, class_code: 'primary1', class_name: 'Primary 1', subjects: 'Math, English', schedule_days: 'Mon/Wed/Fri', schedule_time: '4:00 PM', room: 'Room A', teacher_id: 1, status: 'Active' },
  { id: 2, class_code: 'primary2', class_name: 'Primary 2', subjects: 'Math, Science', schedule_days: 'Tue/Thu', schedule_time: '5:00 PM', room: 'Room B', teacher_id: 2, status: 'Active' },
  { id: 3, class_code: 'primary3', class_name: 'Primary 3', subjects: 'Science, English', schedule_days: 'Mon/Tue/Thu', schedule_time: '6:00 PM', room: 'Room C', teacher_id: 3, status: 'Active' }
];

const teachers = [
  { id: 1, teacher_code: 'teacher01', full_name: 'Alicia Tan', email: 'alicia@example.com', phone: '91234567', subject_specialty: 'Mathematics', class_id: 1, join_date: '2024-01-15', status: 'Active' },
  { id: 2, teacher_code: 'teacher02', full_name: 'Benjamin Lee', email: 'benjamin@example.com', phone: '92345678', subject_specialty: 'Science', class_id: 2, join_date: '2024-02-10', status: 'Active' },
  { id: 3, teacher_code: 'teacher03', full_name: 'Chloe Ng', email: 'chloe@example.com', phone: '93456789', subject_specialty: 'English', class_id: 3, join_date: '2024-03-20', status: 'Active' }
];

const students = [
  { id: 1, student_code: 'primary1-student01', full_name: 'Emma Wong', gender: 'Female', age: 7, class_id: 1, guardian_name: 'Michele Wong', guardian_phone: '81234567', guardian_email: 'michele@example.com', enrolment_date: '2024-04-01', status: 'Active' },
  { id: 2, student_code: 'primary1-student02', full_name: 'Daniel Lim', gender: 'Male', age: 8, class_id: 1, guardian_name: 'Rachel Lim', guardian_phone: '82345678', guardian_email: 'rachel@example.com', enrolment_date: '2024-04-02', status: 'Active' },
  { id: 3, student_code: 'primary2-student01', full_name: 'Isaac Chen', gender: 'Male', age: 8, class_id: 2, guardian_name: 'Kevin Chen', guardian_phone: '83456789', guardian_email: 'kevin@example.com', enrolment_date: '2024-04-03', status: 'Active' },
  { id: 4, student_code: 'primary2-student02', full_name: 'Sophia Koh', gender: 'Female', age: 8, class_id: 2, guardian_name: 'Olivia Koh', guardian_phone: '84567890', guardian_email: 'olivia@example.com', enrolment_date: '2024-04-04', status: 'Active' },
  { id: 5, student_code: 'primary3-student01', full_name: 'Lucas Goh', gender: 'Male', age: 9, class_id: 3, guardian_name: 'Grace Goh', guardian_phone: '85678901', guardian_email: 'grace@example.com', enrolment_date: '2024-04-05', status: 'Active' }
];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': CORS_ORIGIN,
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1e6) { reject(new Error('Payload too large')); req.destroy(); } });
    req.on('end', () => {
      if (!body) return resolve({});
      try { resolve(JSON.parse(body)); } catch (error) { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

function getItemById(list, id) {
  return list.find(item => Number(item.id) === Number(id));
}

function validateTeacher(payload) {
  if (!payload.full_name || !payload.teacher_code || !payload.subject_specialty) {
    throw new Error('Teacher code, full name, and specialty are required');
  }
  if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    throw new Error('Email is invalid');
  }
}

function validateClass(payload) {
  if (!payload.class_code || !payload.class_name) {
    throw new Error('Class code and class name are required');
  }
}

function validateStudent(payload) {
  if (!payload.student_code || !payload.full_name || !payload.class_id) {
    throw new Error('Student code, name, and class are required');
  }
  if (payload.guardian_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.guardian_email)) {
    throw new Error('Guardian email is invalid');
  }
}

function ensureUniqueCode(list, field, value, excludeId = null) {
  const duplicate = list.find(item => Number(item.id) !== Number(excludeId) && String(item[field]).toLowerCase() === String(value).toLowerCase());
  if (duplicate) {
    throw new Error(`${field.replace('_', ' ')} must be unique`);
  }
}

const server = http.createServer(async (req, res) => {
  const origin = new URL(req.url, 'http://localhost');
  const pathname = origin.pathname;

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  try {
    if (pathname === '/api/health') {
      sendJson(res, 200, { status: 'ok' });
      return;
    }

    if (pathname === '/api/summary') {
      sendJson(res, 200, {
        classes: classes.length,
        teachers: teachers.length,
        students: students.length
      });
      return;
    }

    if (pathname === '/api/classes' && req.method === 'GET') {
      sendJson(res, 200, classes);
      return;
    }

    if (pathname === '/api/classes' && req.method === 'POST') {
      const payload = await parseBody(req);
      validateClass(payload);
      ensureUniqueCode(classes, 'class_code', payload.class_code);
      const newItem = {
        id: Date.now(),
        class_code: payload.class_code,
        class_name: payload.class_name,
        subjects: payload.subjects || '',
        schedule_days: payload.schedule_days || '',
        schedule_time: payload.schedule_time || '',
        room: payload.room || '',
        teacher_id: payload.teacher_id || null,
        status: payload.status || 'Active'
      };
      classes.push(newItem);
      sendJson(res, 201, newItem);
      return;
    }

    if (pathname.startsWith('/api/classes/') && req.method === 'GET') {
      const id = pathname.split('/').pop();
      const item = getItemById(classes, id);
      if (!item) return sendJson(res, 404, { error: 'Class not found' });
      const teacher = teachers.find(t => Number(t.id) === Number(item.teacher_id));
      const classStudents = students.filter(s => Number(s.class_id) === Number(item.id));
      sendJson(res, 200, { ...item, teacher, students: classStudents });
      return;
    }

    if (pathname.startsWith('/api/classes/') && (req.method === 'PUT' || req.method === 'DELETE')) {
      const id = pathname.split('/').pop();
      const index = classes.findIndex(item => Number(item.id) === Number(id));
      if (index === -1) return sendJson(res, 404, { error: 'Class not found' });

      if (req.method === 'DELETE') {
        const hasStudents = students.some(student => Number(student.class_id) === Number(id));
        if (hasStudents) {
          return sendJson(res, 409, { error: 'Class cannot be deleted because it still has students assigned.' });
        }
        classes.splice(index, 1);
        sendJson(res, 200, { success: true });
        return;
      }

      const payload = await parseBody(req);
      validateClass(payload);
      ensureUniqueCode(classes, 'class_code', payload.class_code, id);
      classes[index] = { ...classes[index], ...payload, id: Number(id) };
      sendJson(res, 200, classes[index]);
      return;
    }

    if (pathname === '/api/teachers' && req.method === 'GET') {
      sendJson(res, 200, teachers);
      return;
    }

    if (pathname === '/api/teachers' && req.method === 'POST') {
      const payload = await parseBody(req);
      validateTeacher(payload);
      ensureUniqueCode(teachers, 'teacher_code', payload.teacher_code);
      const newTeacher = {
        id: Date.now(),
        teacher_code: payload.teacher_code,
        full_name: payload.full_name,
        email: payload.email || '',
        phone: payload.phone || '',
        subject_specialty: payload.subject_specialty,
        class_id: payload.class_id || null,
        join_date: payload.join_date || new Date().toISOString().slice(0, 10),
        status: payload.status || 'Active'
      };
      teachers.push(newTeacher);
      sendJson(res, 201, newTeacher);
      return;
    }

    if (pathname.startsWith('/api/teachers/') && req.method === 'GET') {
      const id = pathname.split('/').pop();
      const item = getItemById(teachers, id);
      if (!item) return sendJson(res, 404, { error: 'Teacher not found' });
      sendJson(res, 200, item);
      return;
    }

    if (pathname.startsWith('/api/teachers/') && (req.method === 'PUT' || req.method === 'DELETE')) {
      const id = pathname.split('/').pop();
      const index = teachers.findIndex(item => Number(item.id) === Number(id));
      if (index === -1) return sendJson(res, 404, { error: 'Teacher not found' });

      if (req.method === 'DELETE') {
        const teacher = teachers[index];
        classes.forEach(classItem => {
          if (Number(classItem.teacher_id) === Number(teacher.id)) {
            classItem.teacher_id = null;
          }
        });
        teachers.splice(index, 1);
        sendJson(res, 200, { success: true });
        return;
      }

      const payload = await parseBody(req);
      validateTeacher(payload);
      ensureUniqueCode(teachers, 'teacher_code', payload.teacher_code, id);
      teachers[index] = { ...teachers[index], ...payload, id: Number(id) };
      sendJson(res, 200, teachers[index]);
      return;
    }

    if (pathname === '/api/students' && req.method === 'GET') {
      const params = new URL(req.url, 'http://localhost').searchParams;
      const classId = params.get('class_id');
      const filtered = classId ? students.filter(student => Number(student.class_id) === Number(classId)) : students;
      sendJson(res, 200, filtered);
      return;
    }

    if (pathname === '/api/students' && req.method === 'POST') {
      const payload = await parseBody(req);
      validateStudent(payload);
      ensureUniqueCode(students, 'student_code', payload.student_code);
      const newStudent = {
        id: Date.now(),
        student_code: payload.student_code,
        full_name: payload.full_name,
        gender: payload.gender || '',
        age: payload.age || 0,
        class_id: Number(payload.class_id),
        guardian_name: payload.guardian_name || '',
        guardian_phone: payload.guardian_phone || '',
        guardian_email: payload.guardian_email || '',
        enrolment_date: payload.enrolment_date || new Date().toISOString().slice(0, 10),
        status: payload.status || 'Active'
      };
      students.push(newStudent);
      sendJson(res, 201, newStudent);
      return;
    }

    if (pathname.startsWith('/api/students/') && req.method === 'GET') {
      const id = pathname.split('/').pop();
      const item = getItemById(students, id);
      if (!item) return sendJson(res, 404, { error: 'Student not found' });
      sendJson(res, 200, item);
      return;
    }

    if (pathname.startsWith('/api/students/') && (req.method === 'PUT' || req.method === 'DELETE')) {
      const id = pathname.split('/').pop();
      const index = students.findIndex(item => Number(item.id) === Number(id));
      if (index === -1) return sendJson(res, 404, { error: 'Student not found' });

      if (req.method === 'DELETE') {
        students.splice(index, 1);
        sendJson(res, 200, { success: true });
        return;
      }

      const payload = await parseBody(req);
      validateStudent(payload);
      ensureUniqueCode(students, 'student_code', payload.student_code, id);
      students[index] = { ...students[index], ...payload, id: Number(id), class_id: Number(payload.class_id) };
      sendJson(res, 200, students[index]);
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (error) {
    sendJson(res, 400, { error: error.message || 'Bad request' });
  }
});

server.listen(PORT, () => {
  console.log(`Sunrise Tuition Centre API running on http://localhost:${PORT}`);
});
