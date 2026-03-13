const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const { init } = require('./db');

const studentsRouter = require('./routes/students');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize DB schema (if needed)
init();

// View engine setup
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

// Middleware
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// Routes
app.get('/', (req, res) => res.redirect('/students'));
app.use('/students', studentsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found', error: {} });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { message: 'Internal Server Error', error: err });
});

app.listen(PORT, () => {
  console.log(`Student Management System running at http://localhost:${PORT}`);
});
