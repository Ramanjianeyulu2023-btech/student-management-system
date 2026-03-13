const express = require('express');
const router = express.Router();
const { db } = require('../db');

// Helper for handling DB errors
const handleDbError = (res, err) => {
  console.error(err);
  return res.status(500).render('error', { message: 'Database error', error: err });
};

// Function to convert number to Roman numeral
function toRoman(num) {
  const romanNumerals = [
    { value: 1000, symbol: 'M' },
    { value: 900, symbol: 'CM' },
    { value: 500, symbol: 'D' },
    { value: 400, symbol: 'CD' },
    { value: 100, symbol: 'C' },
    { value: 90, symbol: 'XC' },
    { value: 50, symbol: 'L' },
    { value: 40, symbol: 'XL' },
    { value: 10, symbol: 'X' },
    { value: 9, symbol: 'IX' },
    { value: 5, symbol: 'V' },
    { value: 4, symbol: 'IV' },
    { value: 1, symbol: 'I' }
  ];

  let result = '';
  for (const { value, symbol } of romanNumerals) {
    while (num >= value) {
      result += symbol;
      num -= value;
    }
  }
  return result;
}

// Index / list students
router.get('/', (req, res) => {
  const { q } = req.query;
  const params = [];
  let sql = 'SELECT * FROM students';

  if (q && q.trim()) {
    const like = `%${q.trim()}%`;
    sql += ' WHERE studentId LIKE ? OR firstName LIKE ? OR lastName LIKE ? OR email LIKE ? OR course LIKE ?';
    params.push(like, like, like, like, like);
  }

  sql += ' ORDER BY id ASC';

  db.all(sql, params, (err, rows) => {
    if (err) return handleDbError(res, err);
    // Add Roman numeral ID
    const students = rows.map(student => ({
      ...student,
      romanId: toRoman(student.id)
    }));
    res.render('students/list', { students, query: q || '' });
  });
});

// Show create form
router.get('/new', (req, res) => {
  res.render('students/form', { student: {}, action: '/students', method: 'POST', title: 'New Student' });
});

// Create student
router.post('/', (req, res) => {
  const { studentId, firstName, lastName, age, course, email } = req.body;
  const stmt = db.prepare(
    'INSERT INTO students (studentId, firstName, lastName, age, course, email) VALUES (?, ?, ?, ?, ?, ?)'
  );
  stmt.run(studentId || null, firstName, lastName, age || null, course || null, email, function (err) {
    if (err) return handleDbError(res, err);
    res.redirect('/students');
  });
});

// Show edit form
router.get('/:id/edit', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM students WHERE id = ?', [id], (err, student) => {
    if (err) return handleDbError(res, err);
    if (!student) return res.status(404).render('error', { message: 'Student not found', error: {} });
    res.render('students/form', { student, action: `/students/${id}?_method=PUT`, method: 'POST', title: 'Edit Student' });
  });
});

// Update student
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { studentId, firstName, lastName, age, course, email } = req.body;
  db.run(
    'UPDATE students SET studentId = ?, firstName = ?, lastName = ?, age = ?, course = ?, email = ? WHERE id = ?',
    [studentId || null, firstName, lastName, age || null, course || null, email, id],
    function (err) {
      if (err) return handleDbError(res, err);
      res.redirect('/students');
    }
  );
});

// Delete student
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM students WHERE id = ?', [id], function (err) {
    if (err) return handleDbError(res, err);
    res.redirect('/students');
  });
});

// Show single student
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM students WHERE id = ?', [id], (err, student) => {
    if (err) return handleDbError(res, err);
    if (!student) return res.status(404).render('error', { message: 'Student not found', error: {} });
    res.render('students/view', { student });
  });
});

module.exports = router;
