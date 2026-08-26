const API_BASE = 'https://tuition-school-vibe-coding-exercise-main-8hl2.onrender.com';

const state = {
  classes: [],
  teachers: [],
  students: [],
  activeTab: 'classes',
  classFilter: '',
  studentSearch: '',
  selectedClassId: ''
};

const els = {
  summaryGrid: document.getElementById('summary-grid'),
  classList: document.getElementById('class-list'),
  teacherList: document.getElementById('teacher-list'),
  studentList: document.getElementById('student-list'),
  modalRoot: document.getElementById('modal-root'),
  studentClassFilter: document.getElementById('student-class-filter')
};

function sameId(left, right) {
  return String(left ?? '') === String(right ?? '');
}

function dateOnly(value) {
  return value ? String(value).slice(0, 10) : '';
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function enrollmentDate(item) {
  return item.enrolment_date || item.enrollment_date || '';
}

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Request failed');
  }
  return response.json();
}

function renderSummary() {
  const cards = [
    { label: 'Classes', value: state.classes.length },
    { label: 'Teachers', value: state.teachers.length },
    { label: 'Students', value: state.students.length }
  ];

  els.summaryGrid.innerHTML = cards.map(card => `
    <div class="stat-card">
      <div class="label">${card.label}</div>
      <div class="value">${card.value}</div>
    </div>
  `).join('');
}

function renderClassOptions() {
  const teacherOptions = state.teachers.map(t => `<option value="${t.id}">${t.full_name}</option>`).join('');
  const classOptions = state.classes.map(c => `<option value="${c.id}">${c.class_name}</option>`).join('');
  const selects = document.querySelectorAll('select[name="teacher_id"], select[name="class_id"]');
  selects.forEach(select => {
    const current = select.value;
    const options = select.name === 'teacher_id' ? teacherOptions : classOptions;
    select.innerHTML = `${select.name === 'teacher_id' ? '<option value="">Unassigned</option>' : '<option value="">Select class</option>'}${options}`;
    if (current) select.value = current;
  });

  const studentFilterOptions = ['<option value="">All classes</option>']
    .concat(state.classes.map(c => `<option value="${c.id}">${c.class_name}</option>`))
    .join('');
  els.studentClassFilter.innerHTML = studentFilterOptions;
  if (state.selectedClassId) {
    els.studentClassFilter.value = state.selectedClassId;
  }
}

function getFilteredStudents() {
  const search = document.getElementById('student-search').value.toLowerCase();
  return state.students.filter(student => {
    const classMatches = !state.selectedClassId || sameId(student.class_id, state.selectedClassId);
    const nameMatches = student.full_name.toLowerCase().includes(search) || student.student_code.toLowerCase().includes(search);
    return classMatches && nameMatches;
  });
}

function renderClasses() {
  const searchTerm = document.getElementById('class-search').value.toLowerCase();
  const filtered = state.classes.filter(item =>
    item.class_name.toLowerCase().includes(searchTerm) || item.class_code.toLowerCase().includes(searchTerm)
  );
  els.classList.innerHTML = filtered.length ? filtered.map(item => {
    const teacher = item.teacher_name ? { full_name: item.teacher_name } : state.teachers.find(t => sameId(t.id, item.teacher_id));
    return `
      <article class="card">
        <span class="badge">${item.status}</span>
        <h3>${item.class_name} (${item.class_code})</h3>
        <p><strong>Teacher:</strong> ${teacher ? teacher.full_name : 'Unassigned'}</p>
        <p><strong>Room:</strong> ${item.room || '—'}</p>
        <p><strong>Subjects:</strong> ${item.subjects || '—'}</p>
        <div class="card-actions">
          <button class="ghost" data-action="view-class" data-id="${item.id}">View</button>
          <button class="ghost" data-action="edit-class" data-id="${item.id}">Edit</button>
          <button class="danger" data-action="delete-class" data-id="${item.id}">Delete</button>
        </div>
      </article>
    `;
  }).join('') : '<div class="empty-state">No classes found.</div>';
}

function renderTeachers() {
  const searchTerm = document.getElementById('teacher-search').value.toLowerCase();
  const filtered = state.teachers.filter(item =>
    item.full_name.toLowerCase().includes(searchTerm) || item.teacher_code.toLowerCase().includes(searchTerm)
  );
  els.teacherList.innerHTML = filtered.length ? filtered.map(item => {
    const assignedClass = state.classes.find(c => sameId(c.id, item.class_id));
    return `
      <article class="card">
        <span class="badge">${item.status}</span>
        <h3>${item.full_name} (${item.teacher_code})</h3>
        <p><strong>Specialty:</strong> ${item.subject_specialty}</p>
        <p><strong>Class:</strong> ${assignedClass ? assignedClass.class_name : 'Unassigned'}</p>
        <p><strong>Join date:</strong> ${dateOnly(item.join_date) || '—'}</p>
        <p><strong>Email:</strong> ${item.email || '—'}</p>
        <div class="card-actions">
          <button class="ghost" data-action="edit-teacher" data-id="${item.id}">Edit</button>
          <button class="danger" data-action="delete-teacher" data-id="${item.id}">Delete</button>
        </div>
      </article>
    `;
  }).join('') : '<div class="empty-state">No teachers found.</div>';
}

function renderStudents() {
  const filtered = getFilteredStudents();
  els.studentList.innerHTML = filtered.length ? filtered.map(item => {
    const classItem = state.classes.find(c => sameId(c.id, item.class_id));
    return `
      <article class="card">
        <span class="badge">${item.status}</span>
        <h3>${item.full_name}</h3>
        <p><strong>Code:</strong> ${item.student_code}</p>
        <p><strong>Class:</strong> ${classItem ? classItem.class_name : '—'}</p>
        <p><strong>Enrollment date:</strong> ${dateOnly(enrollmentDate(item)) || '—'}</p>
        <p><strong>Guardian:</strong> ${item.guardian_name || '—'}</p>
        <div class="card-actions">
          <button class="ghost" data-action="edit-student" data-id="${item.id}">Edit</button>
          <button class="danger" data-action="delete-student" data-id="${item.id}">Delete</button>
        </div>
      </article>
    `;
  }).join('') : '<div class="empty-state">No students found.</div>';
}

function attachEventHandlers() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      state.activeTab = tab.dataset.tab;
      document.querySelectorAll('.tab').forEach(btn => btn.classList.toggle('active', btn === tab));
      document.querySelectorAll('.panel').forEach(panel => panel.classList.toggle('active-panel', panel.id === `${state.activeTab}-section`));
    });
  });

  document.getElementById('class-search').addEventListener('input', renderClasses);
  document.getElementById('teacher-search').addEventListener('input', renderTeachers);
  document.getElementById('student-search').addEventListener('input', renderStudents);
  els.studentClassFilter.addEventListener('change', (event) => {
    state.selectedClassId = event.target.value;
    renderStudents();
  });

  document.addEventListener('click', async (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    if (action === 'delete-class') {
      if (!confirm('Delete this class?')) return;
      try {
        await api(`/api/classes/${id}`, { method: 'DELETE' });
        await loadData();
      } catch (error) {
        alert(error.message);
      }
    }
    if (action === 'delete-teacher') {
      if (!confirm('Delete this teacher?')) return;
      try {
        await api(`/api/teachers/${id}`, { method: 'DELETE' });
        await loadData();
      } catch (error) {
        alert(error.message);
      }
    }
    if (action === 'delete-student') {
      if (!confirm('Delete this student?')) return;
      try {
        await api(`/api/students/${id}`, { method: 'DELETE' });
        await loadData();
      } catch (error) {
        alert(error.message);
      }
    }
    if (action === 'edit-class') openModal('class', state.classes.find(c => sameId(c.id, id)));
    if (action === 'edit-teacher') openModal('teacher', state.teachers.find(t => sameId(t.id, id)));
    if (action === 'edit-student') openModal('student', state.students.find(s => sameId(s.id, id)));
    if (action === 'view-class') {
      const item = state.classes.find(c => sameId(c.id, id));
      if (!item) return;
      alert(`${item.class_name} (${item.class_code})\nTeacher: ${state.teachers.find(t => sameId(t.id, item.teacher_id))?.full_name || 'Unassigned'}\nStudents: ${state.students.filter(s => sameId(s.class_id, item.id)).length}`);
    }
  });

  document.querySelectorAll('[data-form]').forEach(button => {
    button.addEventListener('click', () => {
      const kind = button.dataset.form.replace('-form', '');
      openModal(kind);
    });
  });
}

function openModal(kind, item = null) {
  const templateId = `${kind}-form-template`;
  const template = document.getElementById(templateId);
  const node = template.content.cloneNode(true);
  const form = node.querySelector('form');
  const classSelect = form.querySelector('select[name="class_id"]');
  const teacherSelect = form.querySelector('select[name="teacher_id"]');

  if (kind === 'class') {
    if (item) {
      Object.entries(item).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field) field.value = ['join_date', 'enrolment_date', 'enrollment_date'].includes(key) ? dateOnly(value) : value ?? '';
      });
    }
    if (teacherSelect) {
      teacherSelect.innerHTML = ['<option value="">Unassigned</option>'].concat(state.teachers.map(t => `<option value="${t.id}">${t.full_name}</option>`)).join('');
      if (item && item.teacher_id) teacherSelect.value = String(item.teacher_id);
    }
  }

  if (kind === 'teacher') {
    if (item) {
      Object.entries(item).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field) field.value = ['join_date', 'enrolment_date'].includes(key) ? dateOnly(value) : value ?? '';
      });
    }
    if (classSelect) {
      classSelect.innerHTML = ['<option value="">Unassigned</option>'].concat(state.classes.map(c => `<option value="${c.id}">${c.class_name}</option>`)).join('');
      if (item && item.class_id) classSelect.value = String(item.class_id);
    }
  }

  if (kind === 'student') {
    if (item) {
      Object.entries(item).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field) field.value = ['enrolment_date', 'enrollment_date'].includes(key) ? dateOnly(value) : value ?? '';
      });
    } else {
      form.elements.namedItem('enrolment_date').value = today();
    }
    if (classSelect) {
      classSelect.innerHTML = ['<option value="">Select class</option>'].concat(state.classes.map(c => `<option value="${c.id}">${c.class_name}</option>`)).join('');
      if (item && item.class_id) classSelect.value = String(item.class_id);
      classSelect.addEventListener('change', () => {
        const selectedClass = state.classes.find(c => sameId(c.id, classSelect.value));
        const codeField = form.elements.namedItem('student_code');
        if (!selectedClass || item || !codeField) return;
        const nextNumber = state.students.filter(student => sameId(student.class_id, selectedClass.id)).length + 1;
        codeField.value = `${selectedClass.class_code}-student${String(nextNumber).padStart(2, '0')}`;
      });
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(form).entries());
    if (kind === 'class') {
      formData.teacher_id = formData.teacher_id || null;
      formData.id = item ? item.id : undefined;
      try {
        if (item) await api(`/api/classes/${item.id}`, { method: 'PUT', body: JSON.stringify(formData) });
        else await api('/api/classes', { method: 'POST', body: JSON.stringify(formData) });
        closeModal();
        await loadData();
      } catch (error) { alert(error.message); }
    }
    if (kind === 'teacher') {
      formData.class_id = formData.class_id || null;
      formData.id = item ? item.id : undefined;
      try {
        if (item) await api(`/api/teachers/${item.id}`, { method: 'PUT', body: JSON.stringify(formData) });
        else await api('/api/teachers', { method: 'POST', body: JSON.stringify(formData) });
        closeModal();
        await loadData();
      } catch (error) { alert(error.message); }
    }
    if (kind === 'student') {
      formData.class_id = formData.class_id || null;
      formData.enrolment_date = formData.enrolment_date || formData.enrollment_date || null;
      formData.id = item ? item.id : undefined;
      try {
        if (item) await api(`/api/students/${item.id}`, { method: 'PUT', body: JSON.stringify(formData) });
        else await api('/api/students', { method: 'POST', body: JSON.stringify(formData) });
        closeModal();
        await loadData();
      } catch (error) { alert(error.message); }
    }
  });

  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = '';
  modal.appendChild(node);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  modal.querySelector('.close-modal')?.addEventListener('click', closeModal);
  els.modalRoot.innerHTML = '';
  els.modalRoot.appendChild(modal);
}

function closeModal() {
  els.modalRoot.innerHTML = '';
}

async function loadData() {
  try {
    const [classes, teachers, students] = await Promise.all([
      api('/api/classes'),
      api('/api/teachers'),
      api('/api/students')
    ]);
    state.classes = classes;
    state.teachers = teachers;
    state.students = students.map(student => ({
      ...student,
      enrolment_date: student.enrolment_date || student.enrollment_date || ''
    }));
    renderSummary();
    renderClasses();
    renderTeachers();
    renderStudents();
    renderClassOptions();
  } catch (error) {
    els.classList.innerHTML = `<div class="empty-state">Could not load data: ${error.message}</div>`;
    els.teacherList.innerHTML = `<div class="empty-state">Could not load data: ${error.message}</div>`;
    els.studentList.innerHTML = `<div class="empty-state">Could not load data: ${error.message}</div>`;
  }
}

attachEventHandlers();
loadData();
