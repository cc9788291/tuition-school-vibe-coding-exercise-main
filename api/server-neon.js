const http = require('http');
const { URL } = require('url');
const { randomUUID } = require('crypto');
const pool = require('./db');

const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const columns = {
  classes: 'class_id AS id, class_code, class_name, subjects, schedule_days, schedule_time, room, teacher_id, status',
  teachers: 'teacher_id AS id, teacher_code, full_name, email, phone, subject_specialty, class_id, join_date, status',
  students: 'student_id AS id, student_code, full_name, gender, age, class_id, guardian_name, guardian_phone, guardian_email, enrolment_date, status'
};
const classColumns = 'classes.class_id AS id, classes.class_code, classes.class_name, classes.subjects, classes.schedule_days, classes.schedule_time, classes.room, classes.teacher_id, classes.status, teachers.full_name AS teacher_name';
const keys = { classes: 'class_id', teachers: 'teacher_id', students: 'student_id' };

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': CORS_ORIGIN, 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type' });
  res.end(JSON.stringify(payload));
}

function body(req) {
  return new Promise((resolve, reject) => {
    let value = '';
    req.on('data', chunk => { value += chunk; if (value.length > 1e6) reject(new Error('Payload too large')); });
    req.on('end', () => { if (!value) return resolve({}); try { resolve(JSON.parse(value)); } catch { reject(new Error('Invalid JSON body')); } });
    req.on('error', reject);
  });
}

function validate(type, data) {
  if (type === 'classes' && (!data.class_code || !data.class_name)) throw new Error('Class code and class name are required');
  if (type === 'teachers' && (!data.full_name || !data.teacher_code || !data.subject_specialty)) throw new Error('Teacher code, full name, and specialty are required');
  if (type === 'students' && (!data.student_code || !data.full_name || !data.class_id)) throw new Error('Student code, name, and class are required');
  if ((data.email || data.guardian_email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || data.guardian_email)) throw new Error('Email is invalid');
}

function id(type) { return `${type[0].toUpperCase()}-${randomUUID()}`; }

async function list(type, classId) {
  const filter = type === 'students' && classId ? ' WHERE class_id = $1' : '';
  const select = type === 'classes' ? classColumns : columns[type];
  const join = type === 'classes' ? ' LEFT JOIN teachers ON classes.teacher_id = teachers.teacher_id' : '';
  const tableAlias = type === 'classes' ? 'classes.' : '';
  const result = await pool.query(`SELECT ${select} FROM ${type}${join}${filter} ORDER BY ${tableAlias}${keys[type]}`, classId ? [classId] : []);
  return result.rows;
}

async function get(type, recordId) {
  const select = type === 'classes' ? classColumns : columns[type];
  const join = type === 'classes' ? ' LEFT JOIN teachers ON classes.teacher_id = teachers.teacher_id' : '';
  const tableAlias = type === 'classes' ? 'classes.' : '';
  const result = await pool.query(`SELECT ${select} FROM ${type}${join} WHERE ${tableAlias}${keys[type]} = $1`, [recordId]);
  return result.rows[0];
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, 'http://localhost');
  const parts = requestUrl.pathname.split('/').filter(Boolean);
  try {
    if (req.method === 'OPTIONS') return sendJson(res, 204, {});
    if (requestUrl.pathname === '/api/health') { await pool.query('SELECT 1'); return sendJson(res, 200, { status: 'ok' }); }
    if (requestUrl.pathname === '/api/summary') {
      const result = await pool.query('SELECT (SELECT COUNT(*)::int FROM classes) AS classes, (SELECT COUNT(*)::int FROM teachers) AS teachers, (SELECT COUNT(*)::int FROM students) AS students');
      return sendJson(res, 200, result.rows[0]);
    }
    const type = parts[1];
    if (!['classes', 'teachers', 'students'].includes(type) || parts.length > 3) return sendJson(res, 404, { error: 'Not found' });
    const recordId = parts[2];

    if (req.method === 'GET' && !recordId) return sendJson(res, 200, await list(type, requestUrl.searchParams.get('class_id')));
    if (req.method === 'GET' && recordId) {
      const item = await get(type, recordId);
      if (!item) return sendJson(res, 404, { error: `${type.slice(0, -1)} not found` });
      if (type === 'classes') {
        const [teacher, students] = await Promise.all([get('teachers', item.teacher_id), list('students', item.id)]);
        return sendJson(res, 200, { ...item, teacher: teacher || null, students });
      }
      return sendJson(res, 200, item);
    }

    if (req.method === 'POST' && !recordId) {
      const data = await body(req); validate(type, data);
      const fields = type === 'classes'
        ? ['class_id', 'class_code', 'class_name', 'subjects', 'schedule_days', 'schedule_time', 'room', 'teacher_id', 'status']
        : type === 'teachers'
          ? ['teacher_id', 'teacher_code', 'full_name', 'email', 'phone', 'subject_specialty', 'class_id', 'join_date', 'status']
          : ['student_id', 'student_code', 'full_name', 'gender', 'age', 'class_id', 'guardian_name', 'guardian_phone', 'guardian_email', 'enrolment_date', 'status'];
      const values = type === 'classes'
        ? [id(type), data.class_code, data.class_name, data.subjects || '', data.schedule_days || '', data.schedule_time || '', data.room || '', data.teacher_id || null, data.status || 'Active']
        : type === 'teachers'
          ? [id(type), data.teacher_code, data.full_name, data.email || '', data.phone || '', data.subject_specialty, data.class_id || null, data.join_date || new Date().toISOString().slice(0, 10), data.status || 'Active']
          : [id(type), data.student_code, data.full_name, data.gender || '', data.age || 0, data.class_id, data.guardian_name || '', data.guardian_phone || '', data.guardian_email || '', data.enrolment_date || new Date().toISOString().slice(0, 10), data.status || 'Active'];
      const result = await pool.query(`INSERT INTO ${type} (${fields.join(', ')}) VALUES (${values.map((_, index) => `$${index + 1}`).join(', ')}) RETURNING ${columns[type]}`, values);
      return sendJson(res, 201, result.rows[0]);
    }

    if (req.method === 'DELETE' && recordId) {
      const key = keys[type];
      const result = await pool.query(`DELETE FROM ${type} WHERE ${key} = $1 RETURNING ${key}`, [recordId]);
      if (!result.rowCount) return sendJson(res, 404, { error: `${type.slice(0, -1)} not found` });
      return sendJson(res, 200, { success: true });
    }

    if (req.method === 'PUT' && recordId) {
      const data = await body(req); validate(type, data);
      const key = keys[type];
      const updateFields = type === 'classes' ? ['class_code', 'class_name', 'subjects', 'schedule_days', 'schedule_time', 'room', 'teacher_id', 'status'] : type === 'teachers' ? ['teacher_code', 'full_name', 'email', 'phone', 'subject_specialty', 'class_id', 'join_date', 'status'] : ['student_code', 'full_name', 'gender', 'age', 'class_id', 'guardian_name', 'guardian_phone', 'guardian_email', 'enrolment_date', 'status'];
      const values = updateFields.map(field => data[field] ?? (['age'].includes(field) ? 0 : ['teacher_id', 'class_id'].includes(field) ? null : ''));
      const result = await pool.query(`UPDATE ${type} SET ${updateFields.map((field, index) => `${field} = $${index + 1}`).join(', ')} WHERE ${key} = $${values.length + 1} RETURNING ${columns[type]}`, [...values, recordId]);
      if (!result.rowCount) return sendJson(res, 404, { error: `${type.slice(0, -1)} not found` });
      return sendJson(res, 200, result.rows[0]);
    }
    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    const status = error.code === '23503' ? 409 : 400;
    sendJson(res, status, { error: error.code === '23505' ? 'That code must be unique' : error.message || 'Bad request' });
  }
});

server.listen(PORT, () => console.log(`Sunrise Tuition Centre API running on port ${PORT}`));