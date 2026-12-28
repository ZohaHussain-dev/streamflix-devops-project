const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const client = require('prom-client');
const seedMovies = require('./movies');

const app = express();
app.disable('x-powered-by'); // do not tell visitors which framework is used
app.use(express.json());

const PORT = process.env.PORT || 5000;
// Never fall back to a known secret in production; tests and local runs get a random one
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is required');
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'streamflix',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'streamflixdb',
});

// Without this, a database restart would crash the whole backend; the pool reconnects by itself
pool.on('error', (err) => console.error('Database connection lost:', err.message));

// ---------- Prometheus metrics (used later in the monitoring module) ----------
client.collectDefaultMetrics();
const httpCounter = new client.Counter({
  name: 'http_requests_total', help: 'Total HTTP requests', labelNames: ['method', 'route', 'status'],
});
const httpHistogram = new client.Histogram({
  name: 'http_request_duration_seconds', help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'], buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2],
});
app.use((req, res, next) => {
  const end = httpHistogram.startTimer();
  res.on('finish', () => {
    const route = req.route ? req.baseUrl + req.route.path : 'unmatched';
    const labels = { method: req.method, route, status: res.statusCode };
    httpCounter.inc(labels);
    end(labels);
  });
  next();
});
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// ---------- Database setup (retries until the DB is ready) ----------
async function initDb(retries = 20) {
  for (let i = 1; i <= retries; i++) {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL)`);
      await pool.query(`CREATE TABLE IF NOT EXISTS movies (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        genre VARCHAR(50) NOT NULL,
        year INTEGER,
        rating NUMERIC(3,1),
        duration_min INTEGER,
        description TEXT)`);
      await pool.query(`CREATE TABLE IF NOT EXISTS my_list (
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
        added_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (user_id, movie_id))`);
      // Unique index + ON CONFLICT makes seeding safe even when several backend pods start together
      await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS movies_title_year_idx ON movies (title, year)');
      for (const m of seedMovies) {
        await pool.query(
          `INSERT INTO movies (title, genre, year, rating, duration_min, description)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (title, year) DO NOTHING`, m);
      }
      console.log('Database ready');
      return;
    } catch (err) {
      console.log(`DB not ready (attempt ${i}/${retries}): ${err.message}`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  console.error('Could not connect to database, exiting');
  process.exit(1);
}

// ---------- Helpers ----------
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Server error' }); });

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// ---------- Routes ----------
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Readiness: also checks that the database answers
app.get('/api/ready', wrap(async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ready' });
}));

app.post('/api/register', wrap(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  if (password.length < 4) return res.status(400).json({ error: 'Password must be at least 4 characters' });
  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (username, password_hash) VALUES ($1, $2)', [username, hash]);
    res.status(201).json({ message: 'Registered' });
  } catch (e) {
    res.status(409).json({ error: 'Username already exists' });
  }
}));

app.post('/api/login', wrap(async (req, res) => {
  const { username, password } = req.body;
  const r = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  if (!r.rows.length || !(await bcrypt.compare(password || '', r.rows[0].password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const user = r.rows[0];
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, username: user.username });
}));

// Browse / search movies (optional ?genre= and ?q=)
app.get('/api/movies', auth, wrap(async (req, res) => {
  const genre = req.query.genre || null;
  const q = req.query.q || null;
  const r = await pool.query(
    `SELECT m.*, (l.movie_id IS NOT NULL) AS in_list
       FROM movies m
       LEFT JOIN my_list l ON l.movie_id = m.id AND l.user_id = $1
      WHERE ($2::text IS NULL OR m.genre = $2)
        AND ($3::text IS NULL OR m.title ILIKE '%' || $3 || '%')
      ORDER BY m.rating DESC, m.id`,
    [req.user.id, genre, q]);
  res.json(r.rows);
}));

app.get('/api/movies/:id', auth, wrap(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const r = await pool.query(
    `SELECT m.*, (l.movie_id IS NOT NULL) AS in_list
       FROM movies m LEFT JOIN my_list l ON l.movie_id = m.id AND l.user_id = $1
      WHERE m.id = $2`, [req.user.id, id]);
  if (!r.rows.length) return res.status(404).json({ error: 'Movie not found' });
  res.json(r.rows[0]);
}));

// My List
app.get('/api/mylist', auth, wrap(async (req, res) => {
  const r = await pool.query(
    `SELECT m.*, true AS in_list FROM my_list l JOIN movies m ON m.id = l.movie_id
      WHERE l.user_id = $1 ORDER BY l.added_at DESC`, [req.user.id]);
  res.json(r.rows);
}));

app.post('/api/mylist/:movieId', auth, wrap(async (req, res) => {
  const movieId = Number.parseInt(req.params.movieId, 10);
  const exists = await pool.query('SELECT 1 FROM movies WHERE id = $1', [movieId]);
  if (!exists.rows.length) return res.status(404).json({ error: 'Movie not found' });
  await pool.query('INSERT INTO my_list (user_id, movie_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.user.id, movieId]);
  res.status(201).json({ message: 'Added to My List' });
}));

app.delete('/api/mylist/:movieId', auth, wrap(async (req, res) => {
  await pool.query('DELETE FROM my_list WHERE user_id = $1 AND movie_id = $2', [req.user.id, Number.parseInt(req.params.movieId, 10)]);
  res.json({ message: 'Removed from My List' });
}));

module.exports = { app, pool, initDb, PORT };
