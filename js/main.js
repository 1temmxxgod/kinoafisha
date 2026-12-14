// Главное приложение Киноафиша
const FALLBACK_MOVIES = [
  { id: 1, title: "Интерстеллар", category: "Фантастика", rating: 4.8, reviewsCount: 1240, price: 450, date: "2026-12-15", time: "19:30", description: "Эпическая история о путешествии через червоточину.", image: "img/interstellar.jpg" },
  { id: 2, title: "Дюна: Часть вторая", category: "Фантастика", rating: 4.7, reviewsCount: 980, price: 500, date: "2026-12-16", time: "18:00", description: "Продолжение саги о Поле Атрейдесе.", image: "img/dune2.jpg" },
  { id: 3, title: "Оппенгеймер", category: "Драма", rating: 4.6, reviewsCount: 2100, price: 400, date: "2026-12-17", time: "20:00", description: "Биографический фильм о создателе атомной бомбы.", image: "img/openheimer.jpg" },
  { id: 4, title: "Барби", category: "Комедия", rating: 4.2, reviewsCount: 1560, price: 380, date: "2026-12-15", time: "16:45", description: "Приключения Барби в реальном мире.", image: "img/barby.jpg" },
  { id: 5, title: "Человек-паук: Паутина вселенных", category: "Мультфильм", rating: 4.9, reviewsCount: 1890, price: 420, date: "2026-12-18", time: "15:30", description: "Майлз Моралес путешествует по мультивселенной.", image: "img/spider-man.jpg" },
  { id: 6, title: "Миссия невыполнима", category: "Боевик", rating: 4.5, reviewsCount: 1120, price: 480, date: "2026-12-19", time: "21:15", description: "Итан Хант и его команда на опасной миссии.", image: "img/mis.jpg" },
  { id: 7, title: "Кракен", category: "Ужасы", rating: 3.9, reviewsCount: 450, price: 350, date: "2026-12-16", time: "22:00", description: "Древнее чудовище в глубинах океана.", image: "img/kraken.jpg" },
  { id: 8, title: "Зверопой 2", category: "Мультфильм", rating: 4.3, reviewsCount: 780, price: 360, date: "2026-12-20", time: "12:00", description: "Животные снова на музыкальном конкурсе.", image: "img/zvery.jpg" }
];

let movies = [];
let displayedCount = 4;
let searchHistory = JSON.parse(localStorage.getItem('kino_search_history') || '[]');
let bookings = JSON.parse(localStorage.getItem('kino_bookings') || '[]');
let currentCancelId = null;
const scrollPositions = {};

// Splash
const splash = document.getElementById('splash');
const onboarding = document.getElementById('onboarding');
const app = document.getElementById('app');

setTimeout(() => {
  splash.classList.add('hide');
  setTimeout(() => {
    splash.style.display = 'none';
    if (!localStorage.getItem('kino_onboarded')) {
      onboarding.classList.add('show');
    } else {
      app.classList.remove('hidden');
      loadMovies();
    }
  }, 500);
}, 2000);

// Онбординг
let slide = 0;
const slides = document.querySelectorAll('.onboarding-slide');

document.querySelectorAll('[data-next]').forEach(btn => {
  btn.addEventListener('click', () => {
    slides[slide].classList.remove('active');
    slide++;
    slides[slide].classList.add('active');
  });
});

document.querySelectorAll('[data-skip]').forEach(btn => {
  btn.addEventListener('click', finishOnboarding);
});

document.getElementById('agreeCheck').addEventListener('change', (e) => {
  document.getElementById('startApp').disabled = !e.target.checked;
});

document.getElementById('startApp').addEventListener('click', finishOnboarding);

function finishOnboarding() {
  localStorage.setItem('kino_onboarded', '1');
  onboarding.classList.remove('show');
  app.classList.remove('hidden');
  loadMovies();
}

// Загрузка фильмов
function loadMovies() {
  const list = document.getElementById('catalogList');
  list.innerHTML = '';
  // скелетоны
  for (let i = 0; i < 3; i++) {
    list.innerHTML += `
      <div class="skeleton-card">
        <div class="skeleton skeleton-poster"></div>
        <div class="skeleton-lines">
          <div class="skeleton skeleton-line"></div>
          <div class="skeleton skeleton-line short"></div>
          <div class="skeleton skeleton-line short"></div>
        </div>
      </div>
    `;
  }

  fetch('data/items.json')
    .then(r => {
      if (!r.ok) throw new Error('fail');
      return r.json();
    })
    .then(data => {
      movies = data;
      setTimeout(() => {
        displayedCount = 4;
        renderCatalog();
        renderMyBookings();
        updateBadge();
      }, 800);
    })
    .catch(() => {
      // если файл не загрузился — берём встроенные данные
      movies = FALLBACK_MOVIES;
      setTimeout(() => {
        displayedCount = 4;
        renderCatalog();
        renderMyBookings();
        updateBadge();
      }, 600);
    });
}

function goToBooking(movieId) {
  window.location.href = 'modules.html?tab=booking&movie=' + movieId;
}

function renderCatalog() {
  const list = document.getElementById('catalogList');
  const empty = document.getElementById('catalogEmpty');
  const err = document.getElementById('catalogError');
  err.classList.add('hidden');

  if (!movies.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  const slice = movies.slice(0, displayedCount);
  list.innerHTML = slice.map(m => {
    const stats = movieStats(m);
    return `
    <div class="movie-card" data-id="${m.id}">
      ${posterHtml(m)}
      <div class="movie-info">
        <h3>${escapeHtml(m.title)}</h3>
        <div class="movie-meta">★ ${stats.rating} (${stats.count}) · ${m.price} ₽</div>
        <div class="movie-meta">${m.date} ${m.time || ''}</div>
      </div>
    </div>
  `;
  }).join('');

  list.querySelectorAll('.movie-card').forEach(card => {
    card.addEventListener('click', () => goToBooking(card.dataset.id));
  });
}

document.getElementById('refreshList').addEventListener('click', () => {
  displayedCount = 4;
  loadMovies();
});

document.getElementById('loadMore').addEventListener('click', () => {
  displayedCount = Math.min(displayedCount + 4, movies.length);
  renderCatalog();
});

document.getElementById('retryCatalog').addEventListener('click', loadMovies);
document.getElementById('retryCatalogErr').addEventListener('click', loadMovies);

// Нижняя навигация + сохранение скролла
document.querySelectorAll('.bottom-nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const page = item.dataset.page;
    // сохранить скролл текущей
    const current = document.querySelector('.page.active');
    if (current) scrollPositions[current.id] = window.scrollY;

    document.querySelectorAll('.bottom-nav-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    const target = document.getElementById('page-' + page);
    target.classList.add('active');
    window.scrollTo(0, scrollPositions['page-' + page] || 0);

    if (page === 'bookings') renderMyBookings();
    if (page === 'search') renderSearchHistory();
  });
});

// Поиск с подсказками
const mainSearch = document.getElementById('mainSearch');
const suggestions = document.getElementById('suggestions');
let activeCat = '';

mainSearch.addEventListener('input', () => {
  const q = mainSearch.value.trim().toLowerCase();
  if (q.length < 1) {
    suggestions.classList.add('hidden');
    renderMainSearch();
    return;
  }
  const matches = movies.filter(m => m.title.toLowerCase().includes(q)).slice(0, 5);
  if (!matches.length) {
    suggestions.classList.add('hidden');
  } else {
    suggestions.classList.remove('hidden');
    suggestions.innerHTML = matches.map(m => `
      <div class="suggestion-item" data-title="${m.title}" tabindex="0">${m.title}</div>
    `).join('');
    suggestions.querySelectorAll('.suggestion-item').forEach(el => {
      el.addEventListener('click', () => {
        mainSearch.value = el.dataset.title;
        suggestions.classList.add('hidden');
        addToHistory(el.dataset.title);
        renderMainSearch();
      });
    });
  }
  renderMainSearch();
});

mainSearch.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    suggestions.classList.add('hidden');
    if (mainSearch.value.trim()) addToHistory(mainSearch.value.trim());
    renderMainSearch();
  }
});

document.getElementById('filterChips').addEventListener('click', (e) => {
  if (!e.target.classList.contains('chip')) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  e.target.classList.add('active');
  activeCat = e.target.dataset.cat;
  renderMainSearch();
});

function addToHistory(term) {
  searchHistory = [term, ...searchHistory.filter(t => t !== term)].slice(0, 5);
  localStorage.setItem('kino_search_history', JSON.stringify(searchHistory));
  renderSearchHistory();
}

function renderSearchHistory() {
  const el = document.getElementById('searchHistory');
  if (!searchHistory.length) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = '<p class="text-muted mb-2" style="font-size:13px;">Недавние:</p>' +
    searchHistory.map(t => `<span class="chip" data-hist="${t}">${t}</span>`).join(' ');
  el.querySelectorAll('[data-hist]').forEach(c => {
    c.addEventListener('click', () => {
      mainSearch.value = c.dataset.hist;
      renderMainSearch();
    });
  });
}

function renderMainSearch() {
  const q = mainSearch.value.trim().toLowerCase();
  const filtered = movies.filter(m => {
    const matchQ = !q || m.title.toLowerCase().includes(q);
    const matchC = !activeCat || m.category === activeCat;
    return matchQ && matchC;
  });
  const results = document.getElementById('mainSearchResults');
  const empty = document.getElementById('mainSearchEmpty');
  if (!filtered.length) {
    results.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  results.innerHTML = filtered.map(m => {
    const stats = movieStats(m);
    return `
    <div class="movie-card" data-id="${m.id}">
      ${posterHtml(m)}
      <div class="movie-info">
        <h3>${escapeHtml(m.title)}</h3>
        <div class="movie-meta">★ ${stats.rating} (${stats.count}) · ${escapeHtml(m.category)} · ${m.price} ₽</div>
      </div>
    </div>
  `;
  }).join('');

  results.querySelectorAll('.movie-card').forEach(card => {
    card.addEventListener('click', () => goToBooking(card.dataset.id));
  });
}

document.getElementById('clearSearch').addEventListener('click', () => {
  mainSearch.value = '';
  activeCat = '';
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.cat === ''));
  renderMainSearch();
});

// Мои брони
function renderMyBookings() {
  bookings = JSON.parse(localStorage.getItem('kino_bookings') || '[]');
  const list = document.getElementById('myBookingsList');
  const empty = document.getElementById('myBookingsEmpty');
  const upcoming = bookings.filter(b => b.status === 'confirmed');

  if (!upcoming.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  list.innerHTML = upcoming.map(b => `
    <div class="card mb-3">
      <div class="flex justify-between items-center">
        <div>
          <div class="fw-bold">${b.movie?.title || 'Фильм'}</div>
          <div class="text-muted" style="font-size:13px;">${b.date} · ${b.qty} билет(а) · ${b.id}</div>
        </div>
        <button class="btn btn-ghost" style="color:#e50914;min-height:40px;" data-cancel="${b.id}">Отменить</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCancelId = btn.dataset.cancel;
      document.getElementById('confirmModal').classList.add('show');
    });
  });
}

document.getElementById('goCatalog').addEventListener('click', () => {
  document.querySelectorAll('.bottom-nav-item').forEach(i => i.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelector('[data-page="catalog"]').classList.add('active');
  document.getElementById('page-catalog').classList.add('active');
});

// Диалог
document.getElementById('modalNo').addEventListener('click', () => {
  document.getElementById('confirmModal').classList.remove('show');
  currentCancelId = null;
});

document.getElementById('modalYes').addEventListener('click', () => {
  document.getElementById('confirmModal').classList.remove('show');
  if (currentCancelId) {
    bookings = bookings.map(b => b.id === currentCancelId ? { ...b, status: 'cancelled' } : b);
    localStorage.setItem('kino_bookings', JSON.stringify(bookings));
    renderMyBookings();
    updateBadge();
    showSnackbar('Бронь отменена');
  }
  currentCancelId = null;
});

// Снекбар
function showSnackbar(text, actionText, actionFn) {
  const bar = document.getElementById('snackbar');
  document.getElementById('snackbarText').textContent = text;
  const act = document.getElementById('snackbarAction');
  if (actionText) {
    act.textContent = actionText;
    act.style.display = 'inline';
    act.onclick = actionFn;
  } else {
    act.style.display = 'none';
  }
  bar.classList.add('show');
  setTimeout(() => bar.classList.remove('show'), 3500);
}

// Бейдж
function updateBadge() {
  bookings = JSON.parse(localStorage.getItem('kino_bookings') || '[]');
  const count = bookings.filter(b => b.status === 'confirmed').length;
  const badge = document.getElementById('bookingsBadge');
  if (count > 0) {
    badge.textContent = count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// Тема
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('kino_theme') || 'dark';
if (savedTheme === 'light') {
  document.documentElement.setAttribute('data-theme', 'light');
  themeToggle.classList.remove('on');
  themeToggle.setAttribute('aria-checked', 'false');
}

themeToggle.addEventListener('click', () => {
  const isDark = !themeToggle.classList.contains('on');
  themeToggle.classList.toggle('on', isDark);
  themeToggle.setAttribute('aria-checked', isDark ? 'true' : 'false');
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('kino_theme', 'dark');
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('kino_theme', 'light');
  }
});

themeToggle.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    themeToggle.click();
  }
});

document.getElementById('notifToggle').addEventListener('click', function() {
  this.classList.toggle('on');
  this.setAttribute('aria-checked', this.classList.contains('on') ? 'true' : 'false');
});

// Офлайн снекбар
window.addEventListener('offline', () => {
  showSnackbar('Нет соединения', 'Повторить', () => location.reload());
});

// Клавиатурная навигация для табов
document.querySelectorAll('.bottom-nav-item').forEach(item => {
  item.setAttribute('tabindex', '0');
});
