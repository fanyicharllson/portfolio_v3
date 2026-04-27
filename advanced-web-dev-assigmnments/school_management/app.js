/* ==========================================
   ICT University – Student Dashboard
   app.js
   ========================================== */

'use strict';

// ─── State ───────────────────────────────────────────────────────────────────
let students = [];          // master list
let deleteTargetId = null;  // id pending deletion

// ─── DOM References ───────────────────────────────────────────────────────────
const form = document.getElementById('studentForm');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelEdit');
const formTitle = document.getElementById('formTitle');
const studentBody = document.getElementById('studentBody');
const emptyState = document.getElementById('emptyState');
const tableCount = document.getElementById('tableCount');
const searchInput = document.getElementById('searchInput');
const filterDept = document.getElementById('filterDept');
const filterLevel = document.getElementById('filterLevel');
const sortBy = document.getElementById('sortBy');
const modal = document.getElementById('modal');
const modalMsg = document.getElementById('modalMsg');
const confirmDel = document.getElementById('confirmDelete');
const cancelDel = document.getElementById('cancelDelete');
const themeToggle = document.getElementById('themeToggle');

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getVal = id => document.getElementById(id).value.trim();
const setErr = (id, msg) => {
  const el = document.getElementById(`err-${id}`);
  const inp = document.getElementById(id);
  if (el) el.textContent = msg;
  if (inp) inp.classList.toggle('invalid', !!msg);
};
const clearErrors = () => {
  ['studentId', 'fullName', 'email', 'department', 'level', 'gpa'].forEach(f => setErr(f, ''));
};

// ─── Validation ───────────────────────────────────────────────────────────────
function validate(data, editingId) {
  let valid = true;

  if (!data.studentId) {
    setErr('studentId', 'Student ID is required.'); valid = false;
  } else if (students.some(s => s.studentId === data.studentId && s.id !== editingId)) {
    setErr('studentId', 'This ID is already taken.'); valid = false;
  }

  if (!data.fullName) {
    setErr('fullName', 'Full name is required.'); valid = false;
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email) {
    setErr('email', 'Email is required.'); valid = false;
  } else if (!emailRe.test(data.email)) {
    setErr('email', 'Enter a valid email address.'); valid = false;
  }

  if (!data.department) {
    setErr('department', 'Please select a department.'); valid = false;
  }

  if (!data.level) {
    setErr('level', 'Please select a level.'); valid = false;
  }

  const gpa = parseFloat(data.gpa);
  if (data.gpa === '') {
    setErr('gpa', 'GPA is required.'); valid = false;
  } else if (isNaN(gpa) || gpa < 0 || gpa > 4) {
    setErr('gpa', 'GPA must be between 0.0 and 4.0.'); valid = false;
  }

  return valid;
}

// ─── Form Submit ──────────────────────────────────────────────────────────────
form.addEventListener('submit', e => {
  e.preventDefault();
  clearErrors();

  const editingId = document.getElementById('editId').value || null;

  const data = {
    studentId: getVal('studentId'),
    fullName: getVal('fullName'),
    email: getVal('email'),
    department: getVal('department'),
    level: getVal('level'),
    gpa: getVal('gpa'),
  };

  if (!validate(data, editingId)) return;

  if (editingId) {
    // Update existing
    const idx = students.findIndex(s => s.id === editingId);
    if (idx !== -1) {
      students[idx] = { ...students[idx], ...data, gpa: parseFloat(data.gpa) };
    }
    stopEditing();
  } else {
    // Add new
    const student = {
      id: crypto.randomUUID(),
      ...data,
      gpa: parseFloat(data.gpa),
      createdAt: Date.now(),
    };
    students.unshift(student);
  }

  saveToStorage();
  renderTable();
  updateStats();
  form.reset();
});

// ─── Editing ──────────────────────────────────────────────────────────────────
function startEditing(id) {
  const s = students.find(s => s.id === id);
  if (!s) return;

  document.getElementById('editId').value = s.id;
  document.getElementById('studentId').value = s.studentId;
  document.getElementById('fullName').value = s.fullName;
  document.getElementById('email').value = s.email;
  document.getElementById('department').value = s.department;
  document.getElementById('level').value = s.level;
  document.getElementById('gpa').value = s.gpa;

  formTitle.textContent = 'Edit Student';
  submitBtn.textContent = 'Update Student';
  cancelBtn.style.display = 'inline-flex';

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopEditing() {
  document.getElementById('editId').value = '';
  formTitle.textContent = 'Add New Student';
  submitBtn.textContent = 'Add Student';
  cancelBtn.style.display = 'none';
  form.reset();
  clearErrors();
}

cancelBtn.addEventListener('click', stopEditing);

// ─── Delete ───────────────────────────────────────────────────────────────────
function requestDelete(id) {
  const s = students.find(s => s.id === id);
  if (!s) return;
  deleteTargetId = id;
  modalMsg.textContent = `Remove "${s.fullName}" (${s.studentId}) permanently?`;
  modal.style.display = 'grid';
}

confirmDel.addEventListener('click', () => {
  if (!deleteTargetId) return;
  // Animate row out
  const row = document.querySelector(`tr[data-id="${deleteTargetId}"]`);
  if (row) {
    row.classList.add('row-exit');
    row.addEventListener('animationend', () => {
      students = students.filter(s => s.id !== deleteTargetId);
      deleteTargetId = null;
      saveToStorage();
      renderTable();
      updateStats();
    }, { once: true });
  } else {
    students = students.filter(s => s.id !== deleteTargetId);
    deleteTargetId = null;
    saveToStorage();
    renderTable();
    updateStats();
  }
  modal.style.display = 'none';
});

cancelDel.addEventListener('click', () => {
  deleteTargetId = null;
  modal.style.display = 'none';
});

// Close modal on overlay click
modal.addEventListener('click', e => {
  if (e.target === modal) {
    deleteTargetId = null;
    modal.style.display = 'none';
  }
});

// ─── Event Delegation for table buttons ──────────────────────────────────────
studentBody.addEventListener('click', e => {
  const editBtn = e.target.closest('.btn-edit');
  const delBtn = e.target.closest('.btn-del');

  if (editBtn) startEditing(editBtn.dataset.id);
  if (delBtn) requestDelete(delBtn.dataset.id);
});

// ─── GPA pill helper ──────────────────────────────────────────────────────────
function gpaPill(gpa) {
  let cls = 'gpa-low';
  if (gpa >= 3.5) cls = 'gpa-high';
  else if (gpa >= 2.5) cls = 'gpa-mid';
  return `<span class="gpa-pill ${cls}">${gpa.toFixed(2)}</span>`;
}

// ─── Render Table ─────────────────────────────────────────────────────────────
function getFiltered() {
  const q = searchInput.value.toLowerCase();
  const dept = filterDept.value;
  const lvl = filterLevel.value;
  const sort = sortBy.value;

  let list = students.filter(s => {
    const matchQ = !q || s.fullName.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q);
    const matchDept = !dept || s.department === dept;
    const matchLvl = !lvl || s.level === lvl;
    return matchQ && matchDept && matchLvl;
  });

  if (sort === 'name') list = [...list].sort((a, b) => a.fullName.localeCompare(b.fullName));
  if (sort === 'gpa-desc') list = [...list].sort((a, b) => b.gpa - a.gpa);
  if (sort === 'gpa-asc') list = [...list].sort((a, b) => a.gpa - b.gpa);

  return list;
}

function renderTable() {
  const list = getFiltered();
  studentBody.innerHTML = '';

  if (list.length === 0) {
    emptyState.style.display = 'flex';
    document.getElementById('studentTable').style.display = 'none';
  } else {
    emptyState.style.display = 'none';
    document.getElementById('studentTable').style.display = 'table';

    list.forEach(s => {
      const tr = document.createElement('tr');
      tr.dataset.id = s.id;
      tr.classList.add('row-enter');

      tr.innerHTML = `
        <td><strong>${escHtml(s.studentId)}</strong></td>
        <td>${escHtml(s.fullName)}</td>
        <td>${escHtml(s.email)}</td>
        <td>${escHtml(s.department)}</td>
        <td>Level ${escHtml(s.level)}</td>
        <td>${gpaPill(s.gpa)}</td>
        <td>
          <div class="actions-cell">
            <button class="btn-edit" data-id="${s.id}">✏️ Edit</button>
            <button class="btn-del"  data-id="${s.id}">🗑️ Delete</button>
          </div>
        </td>
      `;
      studentBody.appendChild(tr);
    });
  }

  tableCount.textContent = `${list.length} record${list.length !== 1 ? 's' : ''}`;
}

// Basic XSS escaping
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function updateStats() {
  const total = students.length;
  const avgGPA = total ? (students.reduce((s, x) => s + x.gpa, 0) / total) : 0;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statGPA').textContent = avgGPA.toFixed(2);

  // Department breakdown
  const deptCount = {};
  students.forEach(s => {
    deptCount[s.department] = (deptCount[s.department] || 0) + 1;
  });

  const deptList = document.getElementById('deptList');
  deptList.innerHTML = '';

  if (Object.keys(deptCount).length === 0) {
    deptList.innerHTML = '<span style="color:var(--text-muted);font-size:13px;">None yet</span>';
  } else {
    Object.entries(deptCount)
      .sort((a, b) => b[1] - a[1])
      .forEach(([dept, cnt]) => {
        const tag = document.createElement('span');
        tag.className = 'dept-tag';
        tag.textContent = `${dept} (${cnt})`;
        deptList.appendChild(tag);
      });
  }
}

// ─── Local Storage ────────────────────────────────────────────────────────────
function saveToStorage() {
  localStorage.setItem('ict_students', JSON.stringify(students));
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('ict_students');
    if (raw) students = JSON.parse(raw);
  } catch {
    students = [];
  }
}

// ─── Search & Filter Listeners ────────────────────────────────────────────────
[searchInput, filterDept, filterLevel, sortBy].forEach(el => {
  el.addEventListener('input', renderTable);
});

// ─── Dark / Light Mode ────────────────────────────────────────────────────────
function applyTheme(dark) {
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : '');
  themeToggle.textContent = dark ? '☀️' : '🌙';
  localStorage.setItem('ict_theme', dark ? 'dark' : 'light');
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  applyTheme(!isDark);
});

// ─── Init ─────────────────────────────────────────────────────────────────────
(function init() {
  // Restore theme
  const savedTheme = localStorage.getItem('ict_theme');
  if (savedTheme === 'dark') applyTheme(true);

  // Load students
  loadFromStorage();
  renderTable();
  updateStats();
})();