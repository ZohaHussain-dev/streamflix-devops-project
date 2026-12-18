const $ = (id) => document.getElementById(id);
let token = localStorage.getItem('token');
let username = localStorage.getItem('username');
let view = 'home';          // 'home' | 'mylist' | 'search'
let currentMovie = null;

/* ---------- API helper ---------- */
async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { logout(); throw new Error('Session expired'); }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

/* ---------- Poster look (generated, no images needed) ---------- */
function gradient(id) {
  const h = (id * 47) % 360;
  return `linear-gradient(160deg, hsl(${h},65%,38%), hsl(${(h + 70) % 360},70%,12%))`;
}

function makeCard(m) {
  const d = document.createElement('div');
  d.className = 'card';
  d.setAttribute('data-testid', 'movie-card');
  d.style.background = gradient(m.id);
  if (m.in_list) {
    const b = document.createElement('span');
    b.className = 'badge'; b.textContent = 'In List';
    d.appendChild(b);
  }
  const t = document.createElement('div');
  t.className = 'c-title'; t.textContent = m.title;
  const meta = document.createElement('div');
  meta.className = 'c-meta'; meta.textContent = `${m.year} • ★ ${m.rating}`;
  d.append(t, meta);
  d.onclick = () => openModal(m);
  return d;
}

/* ---------- Screens ---------- */
function showMain() {
  $('login-screen').classList.add('hidden');
  $('main-screen').classList.remove('hidden');
  $('welcome').textContent = username;
  go('home');
}

function logout() {
  localStorage.clear(); token = null; username = null;
  $('main-screen').classList.add('hidden');
  $('login-screen').classList.remove('hidden');
}

function setActive(name) {
  $('nav-home').classList.toggle('active', name === 'home');
  $('nav-mylist').classList.toggle('active', name === 'mylist');
}

async function go(name, query) {
  view = name;
  const content = $('content');
  content.innerHTML = '';
  try {
    if (name === 'home') {
      setActive('home');
      const movies = await api('/movies');
      renderHero(movies[0]);
      const genres = [...new Set(movies.map((m) => m.genre))];
      genres.forEach((g) => {
        const title = document.createElement('h3');
        title.className = 'row-title'; title.textContent = g;
        const row = document.createElement('div');
        row.className = 'row'; row.setAttribute('data-testid', 'genre-row');
        movies.filter((m) => m.genre === g).forEach((m) => row.appendChild(makeCard(m)));
        content.append(title, row);
      });
    } else if (name === 'mylist') {
      setActive('mylist');
      $('hero').innerHTML = '';
      const movies = await api('/mylist');
      const title = document.createElement('h3');
      title.className = 'row-title'; title.textContent = 'My List';
      content.appendChild(title);
      renderGrid(content, movies, 'Your list is empty. Add movies from Home.');
    } else if (name === 'search') {
      setActive('');
      $('hero').innerHTML = '';
      const movies = await api('/movies?q=' + encodeURIComponent(query));
      const title = document.createElement('h3');
      title.className = 'row-title'; title.textContent = `Results for "${query}"`;
      content.appendChild(title);
      renderGrid(content, movies, 'No titles found.');
    }
  } catch (e) { console.error(e); }
}

function renderGrid(parent, movies, emptyText) {
  if (!movies.length) {
    const p = document.createElement('p');
    p.className = 'empty'; p.setAttribute('data-testid', 'empty-msg'); p.textContent = emptyText;
    parent.appendChild(p);
    return;
  }
  const grid = document.createElement('div');
  grid.className = 'grid'; grid.setAttribute('data-testid', 'movie-grid');
  movies.forEach((m) => grid.appendChild(makeCard(m)));
  parent.appendChild(grid);
}

function renderHero(m) {
  const hero = $('hero');
  hero.style.background = `linear-gradient(to top, #141414, transparent 70%), ${gradient(m.id)}`;
  hero.innerHTML = '';
  const h1 = document.createElement('h1'); h1.textContent = m.title;
  const p = document.createElement('p'); p.textContent = m.description;
  const btns = document.createElement('div'); btns.className = 'btns';
  const info = document.createElement('button');
  info.className = 'btn-grey'; info.textContent = 'More Info';
  info.onclick = () => openModal(m);
  btns.appendChild(info);
  hero.append(h1, p, btns);
}

/* ---------- Modal ---------- */
function openModal(m) {
  currentMovie = m;
  $('modal-poster').style.background = gradient(m.id);
  $('modal-title').textContent = m.title;
  $('modal-meta').textContent = `${m.year} • ★ ${m.rating} • ${m.duration_min} min • ${m.genre}`;
  $('modal-desc').textContent = m.description;
  updateListButton();
  $('modal').classList.remove('hidden');
}
function updateListButton() {
  $('modal-list-btn').textContent = currentMovie.in_list ? '✓ In My List (remove)' : '+ Add to My List';
}
$('modal-close').onclick = () => $('modal').classList.add('hidden');
$('modal').onclick = (e) => { if (e.target === $('modal')) $('modal').classList.add('hidden'); };

$('modal-list-btn').onclick = async () => {
  if (currentMovie.in_list) {
    await api('/mylist/' + currentMovie.id, 'DELETE');
    currentMovie.in_list = false;
  } else {
    await api('/mylist/' + currentMovie.id, 'POST');
    currentMovie.in_list = true;
  }
  updateListButton();
  refreshView();
};

function refreshView() {
  if (view === 'search') go('search', $('search').value.trim());
  else go(view);
}

/* ---------- Login / register ---------- */
$('login-btn').onclick = async () => {
  try {
    const d = await api('/login', 'POST', { username: $('username').value, password: $('password').value });
    token = d.token; username = d.username;
    localStorage.setItem('token', token); localStorage.setItem('username', username);
    $('auth-msg').textContent = '';
    showMain();
  } catch (e) { $('auth-msg').className = 'msg'; $('auth-msg').textContent = e.message; }
};

$('register-btn').onclick = async () => {
  try {
    await api('/register', 'POST', { username: $('username').value, password: $('password').value });
    $('auth-msg').className = 'msg ok';
    $('auth-msg').textContent = 'Registered! Now sign in.';
  } catch (e) { $('auth-msg').className = 'msg'; $('auth-msg').textContent = e.message; }
};

/* ---------- Navigation + search ---------- */
$('logout-btn').onclick = logout;
$('nav-home').onclick = (e) => { e.preventDefault(); $('search').value = ''; go('home'); };
$('nav-mylist').onclick = (e) => { e.preventDefault(); $('search').value = ''; go('mylist'); };

let timer;
$('search').oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const q = $('search').value.trim();
    if (q) go('search', q); else go('home');
  }, 300);
};

if (token) showMain();
