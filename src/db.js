const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, '..', 'sqlite.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Failed to open database', err);
    process.exit(1);
  }
});

const init = () => {
  const createStudentsTable = `
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId TEXT,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      age INTEGER,
      course TEXT,
      email TEXT NOT NULL,
      enrolledAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `;

  db.serialize(() => {
    db.run(createStudentsTable, (err) => {
      if (err) {
        console.error('Failed to create students table', err);
        process.exit(1);
      }
    });

    // Remove unique constraint on email if it exists (to allow duplicate emails)
    db.run("DROP INDEX IF EXISTS sqlite_autoindex_students_1;", (err) => {
      if (err) console.log('Could not drop email unique index:', err.message);
    });
    db.all("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='students' AND sql LIKE '%email%';", (err, rows) => {
      if (err) return;
      rows.forEach((row) => {
        db.run(`DROP INDEX ${row.name};`, (dropErr) => {
          if (dropErr) console.log('Could not drop index:', dropErr.message);
        });
      });
    });

    // Add missing columns for existing installations
    const addColumnIfMissing = (columnName, columnType) => {
      db.all(`PRAGMA table_info(students)`, (err, columns) => {
        if (err) return;
        const exists = columns.some((c) => c.name === columnName);
        if (!exists) {
          db.run(`ALTER TABLE students ADD COLUMN ${columnName} ${columnType}`);
        }
      });
    };

    addColumnIfMissing('studentId', 'TEXT');
    addColumnIfMissing('age', 'INTEGER');
    addColumnIfMissing('course', 'TEXT');
  });
};

module.exports = {
  db,
  init,
};
